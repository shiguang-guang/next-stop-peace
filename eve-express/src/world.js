const {sin,cos,PI,abs,min,max,sqrt,pow}=Math,TAU=PI*2,clamp=(n,a=0,b=1)=>min(b,max(a,n)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
let seed=1048;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),noise=()=>rand()+rand()+rand()-1.5;
const image=url=>{const im=new Image();im.src=url;return im},tile=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const V=(...args)=>new T.Vector3(...args),rgb=c=>new T.Color(c),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=$('#world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,120);
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'default'});
renderer.setClearColor(0x040d21,1);
cam.near=.035;
let W,H,D,phase=0,age=999,mode=0,dest=0,tint=gift.tint,scattering=false,sim=0,wishTime=-100;
const now=()=>sim;
const group=(parent=scene,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
const mesh=(p,geo,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o};
const matte=c=>new T.MeshStandardMaterial({color:c,roughness:.85}),plain=c=>new T.MeshBasicMaterial({color:c});
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,13,10),cone=new T.ConeGeometry(1,1,8),rod=new T.CylinderGeometry(1,1,1,14);
function shape(parent,geo,mat,x,y,z,w,h=w,d=w){const o=mesh(parent,geo,mat,x,y,z);o.scale.set(w,h,d);return o}
const box=(p,m,...a)=>shape(p,cube,m,...a),ball=(p,m,...a)=>shape(p,orb,m,...a),cyl=(p,m,...a)=>shape(p,rod,m,...a);
function line(p,mat,coords,r=.014){const path=new T.CatmullRomCurve3(coords.map(v=>V(...v)));return mesh(p,new T.TubeGeometry(path,max(10,coords.length*3),r,6,false),mat)}
scene.fog=new T.FogExp2(0x343053,.018);
const key=new T.DirectionalLight(0xffddba,2.25);key.position.set(-4,10,6);scene.add(key,new T.HemisphereLight(0xa6d7ff,0x655074,1.35));
const rim=new T.DirectionalLight(0xb1b7ff,1.9);rim.position.set(6,8,-9);scene.add(rim);
function radial(stops){const c=tile(128),g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);for(const [v,a] of stops)grad.addColorStop(v,`rgba(255,255,255,${a})`);g.fillStyle=grad;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
const aura=radial([[0,1],[.1,.67],[.26,.27],[.58,.055],[1,0]]),fuzz=radial([[0,1],[.18,.88],[.7,.24],[1,0]]);
function glow(p,x,y,z,size,color,opacity=.65){const s=new T.Sprite(new T.SpriteMaterial({map:aura,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}));s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s}
function soft(p,x,y,z,w,d,color,opacity=.7,light=false){const s=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fuzz,color,transparent:true,opacity,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending}),x,y,z);s.rotation.x=-PI/2;return s}
function project(v){const p=v.clone().project(cam);return [(1+p.x)*W/2,(1-p.y)*H/2,p.z]}
function attribute(geo,key,values,length=3){geo.setAttribute(key,new T.Float32BufferAttribute(values,length));return geo.attributes[key]}
const skyMap=new T.Texture($('#alps'));skyMap.generateMipmaps=false;skyMap.minFilter=T.LinearFilter;skyMap.needsUpdate=true;skyMap.wrapS=T.MirroredRepeatWrapping;
const sky=mesh(scene,new T.SphereGeometry(85,60,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{view:{value:skyMap},atLake:{value:0},clockSky:{value:0},luna:{value:0},litSky:{value:0}},vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`
 uniform sampler2D view;uniform float atLake,clockSky,luna,litSky;varying vec3 ray;
 float hash21(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float smoothNoise(vec2 p){
  vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 b=floor(p);
  return mix(mix(hash21(b),hash21(b+vec2(1,0)),f.x),mix(hash21(b+vec2(0,1)),hash21(b+1.),f.x),f.y);
 }
 void main(){
  vec3 d=normalize(ray);
  float yaw=atan(d.x,-d.z), lat=asin(clamp(d.y,-1.,1.));
  vec2 uv=vec2(.5+yaw/2.04,.382+lat*1.43);
  vec3 c=texture2D(view,clamp(uv,vec2(-4.,.002),vec2(4.,.998))).rgb;
  c=mix(c,vec3(.026,.042,.119),smoothstep(.93,1.08,uv.y));
  c=mix(vec3(.23,.26,.4),c,smoothstep(-.2,.07,uv.y));
  c*=vec3(.91,.9,.98);
  if(atLake>.001){
   float u=yaw+2.29;
   c=mix(c,c*vec3(.36,.52,.81),atLake*smoothstep(-.04,.115,lat));
   float edge=.146+.064*sin(u*8.+clockSky*.12)+.022*sin(u*18.-clockSky*.17);
   float gap=lat-edge;
   float silk=.64+.36*smoothNoise(vec2(u*250.+clockSky*.6-lat*4.,.1));
   float fold=exp(-abs(gap)*mix(36.,11.,smoothstep(-.01,.014,gap)));
   vec3 color=mix(vec3(.08,.89,.67),vec3(.44,.34,.88),.5+.5*sin(u*9.+clockSky*.23));
   c+=atLake*color*(.84*silk*fold+.1*exp(-abs(gap)*6.))*smoothstep(.032,.09,lat);
  }
  vec3 mc=normalize(vec3(sin(luna),.157,-cos(luna)));
  float r=length(d-mc)*mix(1.55,1.,smoothstep(.13,.33,abs(luna)));
  c+=vec3(.53,.29,.135)*(exp(-r*17.)*.81+exp(-abs(r-.037)*124.)*.41);
  float grit=.64*smoothNoise(d.xy*213.)+.36*smoothNoise(d.xy*652.);
  c=mix(c,vec3(1.,.951,.777)+vec3(.1,.13,.18)*(grit-.68),1.-smoothstep(.035,.0367,r));
  if(lat>.04 && r>.037){
   vec2 field=vec2(yaw,lat)*76., cell=floor(field);
   float rnd=hash21(cell), dist=length(fract(field)-.2-.6*vec2(hash21(cell+2.),hash21(cell-4.)));
   c+=vec3(.97,.89,.75)*(1.-smoothstep(0.,.138,dist))*step(.93,rnd)*(.62+.35*sin(1.7*clockSky+rnd*490.))*smoothstep(.04,.18,lat);
  }
  c+=litSky*vec3(.15,.07,.02)*exp(-abs(lat)*5.);
  gl_FragColor=vec4(c,1.);
 }`}));sky.renderOrder=-9;
const ground=new T.CircleGeometry(16.2,128);ground.rotateX(-PI/2);
const snowPad=mesh(scene,ground,new T.ShaderMaterial({
 uniforms:{sunset:{value:0}},
 vertexShader:`varying vec2 pos;void main(){pos=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 pos;uniform float sunset;
 float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float n(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
 void main(){vec2 p=pos;float d=length(p),grain=hash(floor(p*243.));
 float h=n(p*.52)*.21+.088*n(p*3.3)+.046*n(p*11.)+.027*n(p*46.)+.047*grain;
 vec3 c=vec3(.285,.342,.52)+h*vec3(.94,.91,.84);
 c+=vec3(.55,.24,.039)*exp(-d*d*.124)*(.74+.58*sunset);
 float bed=abs(d-4.12);
 c=mix(c,vec3(.15,.116,.165)+.12*n(p*51.),1.-smoothstep(.31,.44,bed+.074*n(p*5.)));
 c+=.24*step(.998,grain);
 gl_FragColor=vec4(c,1.);}`}),0,-.032,0);
const groundShade=soft(scene,0,-.018,0,5.8,5.1,0x130e19,.78);
const brass=matte(0xe39a42),wood=matte(0x562a22),cream=plain(0xffedb2);
function batch(root){
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),groups=new Map();
 root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;
   let id=o.geometry.uuid+o.material.uuid;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(o);
 });
 for(const arr of groups.values()){
   if(arr.length<3)continue;
   const m=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);
   arr.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));o.removeFromParent()});
   root.add(m);
 }
}
function paint(w,h,f){
 const canv=tile(w,h);f(canv.getContext('2d'),w,h);
 const map=new T.CanvasTexture(canv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.15});
}
function plaque(p,m,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)}
function hoop(p,m,x,y,z,r,d,flat=true){
 const o=mesh(p,new T.TorusGeometry(r,d,8,Math.max(32,Math.ceil(r*36))),m,x,y,z);
 if(flat)o.rotation.x=PI/2;return o;
}
