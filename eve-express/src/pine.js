// A fir for the night train. Each skirt is made of little, forked evergreen tips.
const pine=group(),spruce=group(pine),height=6.32,starHeight=6.435;
const spiral=t=>{
 const angle=TAU*(3.54*t+.14),radius=.23+2.23*t;
 return [radius*sin(angle),6.16-5.54*t+.088*sin(2*angle),radius*cos(angle)]
};
cyl(spruce,wood,0,.55,0,.154,1.1);
const firCore=shape(spruce,cone,matte(0x06453e),0,3.08,0,1.74,6.04,1.74);
firCore.rotation.y=.17;
const green=[],hue=[],lightsPos=[],lightSeed=[];
function twig(p,q,k,ice){
 green.push(...p,...q);
 hue.push(.002,.017*k,.021*k,ice?.37:.013*k,ice?.55:.151*k,ice?.78:.107*k)
}
function lampDot(p,size,power){
 lightsPos.push(...p);lightSeed.push(size,power,rand()*TAU)
}
for(let floor=0;floor<13;floor++){
 const t=(floor+1)/13,n=21+floor*2,level=.17+5.51*t;
 const reach=(.2+2.45*(1-.86*t))*(.96+.07*rand());
 for(let branch=0;branch<n;branch++){
  const a=TAU*(branch/n+.24*t)+noise()*.025,bend=noise()*.045;
  const at=(u,side=0)=>{
   const az=a+bend*u+side*.105*u,r=.048+reach*u;
   return [sin(az)*r,level+.34*(1-u)-.38*u*u+side*.17*u,cos(az)*r]
  };
  twig(at(0),at(1),.61+.27*rand(),false);
  for(let j=0;j<18;j++){
   const u=.075+j*.048;
   for(const side of [-1,1]){
    const f=.61+.37*rand();
    for(let k=0;k<4;k++){
     const d=k/4,v=side*(.009+.14*u)*d;
     const tip=at(u+.018+.12*d,v+.065*side+noise()*.018);
     twig(at(u,v),tip,f,k>1&&rand()<.12);
     if(rand()<.1)lampDot(tip,.61+1.2*rand(),rand()**7)
    }
   }
   if(j%3===1&&rand()<.3)lampDot(at(u,.06*(branch%2?1:-1)),.61+rand(),rand()**9)
  }
 }
}
const branchGeo=new T.BufferGeometry();
attribute(branchGeo,'position',green);attribute(branchGeo,'color',hue);
spruce.add(new T.LineSegments(branchGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false})));
for(let i=0;i<1810;i++){
 const p=spiral(rand());
 lampDot(p.map(n=>n+noise()*.069),.57+1.57*rand(),.75+.25*rand())
}
const sun={pixels:{value:1},glowLevel:{value:1},clock:{value:0},light:{value:rgb(0)}};
const dustGeo=new T.BufferGeometry();
attribute(dustGeo,'position',lightsPos);attribute(dustGeo,'a',lightSeed);
const dust=new T.Points(dustGeo,new T.ShaderMaterial({uniforms:sun,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 a;uniform float pixels,clock,glowLevel;uniform vec3 light;varying vec3 c;
 void main(){
  float blink=pow(.5+.5*cos(a.z*19.+clock*1.9),5.);
  vec4 pos=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*pos;
  gl_PointSize=clamp(a.x*(1.2+1.4*blink+a.y)*pixels*10./-pos.z,1.,19.);
  c=mix(vec3(.13,.48,.36),light,a.y)*(.37+blink*.5+glowLevel*.13);
 }`,
 fragmentShader:`varying vec3 c;void main(){
  vec2 q=gl_PointCoord*2.-1.;float b=max(0.,1.-dot(q,q));gl_FragColor=vec4(c,b*b);
 }`}));
dust.renderOrder=4;pine.add(dust);
function palette(){
 const colours=[0xffca67,0x93eaff,0xff98a2];
 sun.light.value.set(colours[tint]).convertLinearToSRGB();
 windows.color.set(colours[tint]);windowHalo.forEach(s=>s.material.color.copy(windows.color))
}
function tickPine(t,e){
 sun.clock.value=t;sun.pixels.value=clamp(H*D/606,1,4);
 halo.material.opacity=.34+.026*sin(1.8*t)+e*.22;
}
