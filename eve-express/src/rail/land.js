// Snowbound terminus. All structures inhabit world space, also in walk and ride views.
const iron=matte(0x162134),firGreen=matte(0x09504a),wine=matte(0x99162a),snow=matte(0xdbe9ff),wheat=matte(0xeab65f),coal=matte(0x1b1923),lamp=plain(0xffbb54),ivory=matte(0xffedc6);
const R=4.12,platform=group(),tower=group(),forest=group(),gifts=group(),rail=group();
const labelMat=(str,color='#30212a',bg='#ffe4a3',size=92)=>paint(768,164,(g,w,h)=>{
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=5;g.strokeRect(10,10,w-20,h-20);
 g.font='bold '+size+'px "Songti SC",SimSun,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(str,w/2,h/2+4,w-48)
});
// Dense banks of snow distinguish the open platform and distant timberline.
function firGeometry(){
 const pts=[],colors=[];
 const tri=(a,b,c,hue)=>{pts.push(...a,...b,...c);colors.push(...hue,...hue,...hue)};
 for(let k=0;k<11;k++){
  let t=k/11,rad=.226*(1-.85*t),jitter=rand()*2,base=.035+t*.87;
  for(let j=0;j<16;j++){
   const az=TAU*j/16+jitter,reach=.78+.26*rand(),bend=noise()*.031;
   const at=(a,w,y)=>[rad*(sin(az)*a+cos(az)*w),base+y+a*bend,rad*(cos(az)*a-sin(az)*w)];
   const top=at(.006,0,.24-.1*t),b=at(reach,0,.002),f=.6+.36*rand();
   for(const sign of [-1,1]){
    const wing=at(.83*reach,.249*sign,.004),needle=at(reach*1.1,-.02*sign,-.02);
    tri(top,wing,needle,[.011,.034*f,.07]);
    tri(top,b,wing,[.085*f,.156*f,.225*f]);
    for(let i=0;i<3;i++){
      let v=i*.219+.17,s=sign*(.236-.031*i),hit=at(v*reach,s*.18,(1-v)**1.45*.183);
      tri(hit,at((v+.38)*reach,s*.8,.008),at((v+.25)*reach,s,.024),[.042*f,.091*f,.127*f]);
      if(rand()<.82)tri(hit,at((v+.34)*reach,s*.69,.022),at((v+.26)*reach,s,.034),[.26*f,.31*f,.46*f]);
    }
   }
  }
 }
 const geo=new T.BufferGeometry();attribute(geo,'position',pts);attribute(geo,'color',colors);return geo;
}
const firMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),firGeo=[firGeometry(),firGeometry()];
function fir(p,x,z,h){
 const f=group(p,x,0,z);f.rotation.y=rand()*TAU;f.scale.setScalar(h);
 mesh(f,firGeo[+(rand()>.5)],firMat);cyl(f,wood,0,.16,0,.025,.32);
}
for(let k=0;k<54;k++){
 const a=k*TAU/54,r=10+rand()*4,x=r*sin(a),z=r*cos(a);
 if(z>4.6||Math.hypot(x+9.7,z-6.25)<6)continue;
 const h=1.1+rand()*2.95;
 fir(forest,x,z,h);ball(forest,snow,x,.015,z,h*.4,h*.09,h*.24);
}
for(const [x,z,h] of [[-8,-1,4.25],[-9,2.5,3.8],[10.73,-1.27,4.47],[10.17,.91,3.8],[-7.9,.47,2.8],[-7.2,-6,3.8],[1.4,-9,1.6],[-2,-9,1.7],[7.7,-6.5,2.5]])fir(forest,x,z,h);
for(let j=0;j<56;j++){
 const a=TAU*j/56,r=8.6+rand()*3;
 const mound=ball(forest,snow,sin(a)*r,-.08,cos(a)*r,1.3+rand(),.21+rand()*.32,1+rand());
 if(Math.hypot(mound.position.x+9.7,mound.position.z-6.25)<5.7)forest.remove(mound)
}
batch(forest);
// A quiet, optional lakeside branch. Its aurora reflection is the visual key
// to the dream note, while the tree and railway remain the primary landmarks.
const dreamLake=group(scene,-9.7,0,6.25);
dreamLake.rotation.y=2.29;
dreamLake.scale.set(1,1,1);
const fallen=group(dreamLake,0,.225,0);
shape(fallen,starMesh,cream,0,0,0,.101);
glow(fallen,0,0,.03,.84,0xffb04b,.9);
glow(fallen,0,0,.06,.39,0xffecab,.89);
for(const [x,z,h] of [[-4.4,-2,1.76],[4.3,-2,1.22],[4.8,-1.6,2.6],[-3.6,-3.3,1.1],[-3.99,-2.87,1.55],[3.65,-3.45,.71]]){
 const p=dreamLake.localToWorld(V(x,0,z));fir(scene,p.x,p.z,h);
 ball(dreamLake,snow,x,.01,z,.69,.22,.47)
}
const lakeShore=mesh(dreamLake,new T.CircleGeometry(1,96),matte(0x202a40),0,-.019,0);
lakeShore.rotation.x=-PI/2;lakeShore.scale.set(4.17,2.72,1);
const lakeRim=mesh(dreamLake,new T.RingGeometry(.92,1.1,96),matte(0x9caec0),0,-.006,0);
lakeRim.rotation.x=-PI/2;lakeRim.scale.set(4.07,2.57,1);
const lakeWater=mesh(dreamLake,new T.CircleGeometry(1,96),new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{time:{value:0},view:{value:skyMap}},
 vertexShader:`uniform float time;varying vec2 lakePoint;
 void main(){
  lakePoint=position.xy;
  vec3 p=position;
  p.z+=.008*sin(position.x*6.+time*.45)*sin(position.y*8.-time*.31);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform float time;uniform sampler2D view;varying vec2 lakePoint;
 void main(){
  vec2 p=lakePoint;
  float grain=fract(sin(dot(floor(p*vec2(29.,412.)),vec2(49.,37.)))*1547.);
  float ring=length(p*vec2(1.6,1.));
  float ripple=sin(280.*p.y+sin(20.*p.x+time)+time*1.2)*.5+sin(157.*p.y+3.*p.x-time)*.34+grain;
  float x=p.x+.012*ripple,y=p.y+.029*ripple;
  vec3 reflected=texture2D(view,vec2(.5+x*.32,.335+.53*(.93-y))).rgb;
  float wave=.08+.14*sin(x*9.+time*.24)+.054*sin(x*18.-time*.19);
  vec3 aurora=mix(vec3(.09,.96,.77),vec3(.38,.3,.9),.5+.5*sin(x*11.+.23*time));
  vec3 water=mix(vec3(.033,.087,.19),reflected,.54);
  water+=.53*aurora*exp(-abs(y-wave)*6.)*(.83+.17*ripple);
  water+=vec3(.92,.69,.36)*exp(-abs(x)*35.-abs(y+.21)*3.)*pow(max(0.,.4+.6*ripple),3.);
  water+=.088*vec3(.7,.98,1.)*sin(ring*57.-time*2.6)*exp(-ring*3.);
  water+=.36*smoothstep(.83,.995,length(p));
  gl_FragColor=vec4(water,1.);
 }`
}),0,.009,0);
lakeWater.rotation.x=-PI/2;lakeWater.scale.set(3.88,2.42,1);
function garlandBulbs(p,start,end,y,z,count,depth){
 for(let i=0;i<=count;i++){
  const t=i/count,x=mix(start,end,t),h=y-depth*sin(PI*t);
  ball(p,cream,x,h,z,.027);
  if(i%4===0)glow(p,x,h,z+.03,.34,0xffb045,.87);
 }
}
function trunk(p,x,y,z,w,h,d,m=wine,wrap=wheat){
 const b=group(p,x,y,z);b.rotation.y=noise()*.45;
 box(b,m,0,h*.5,0,w,h,d);box(b,m,0,h*.91,0,w*1.06,h*.22,d*1.06);
 box(b,wrap,0,h*.5,0,w*.132,h*1.05,d*1.09);box(b,wrap,0,h*.5,0,w*1.08,h*1.04,d*.14);
 for(let s of [-1,1]){
  const a=shape(b,ring,wrap,s*w*.114,h*1.09,0,w*.14,w*.072,w*.1);a.rotation.z=s*.37;
 }
}
for(let i=0;i<23;i++){
 const a=i*TAU/23,r=1.9+.83*rand(),k=.3+rand()*.38;
 trunk(gifts,r*sin(a),0,r*cos(a),k,k*(.56+.36*rand()),k*.73,[wine,ivory,firGreen,wood][i%4],i%4===1?wine:wheat);
}
batch(gifts);
for(let n=0;n<3;n++){
 const r=[.23,.42,.66][n];glow(crown,0,0,.025,r*2.22,0xffc460,.46)
}
const clockFace=paint(512,512,(g,w,h)=>{
 g.translate(256,256);g.fillStyle='#ffedb6';g.beginPath();g.arc(0,0,253,0,TAU);g.fill();
 g.fillStyle=g.strokeStyle='#401e20';
 for(let r of [245,230,149,16]){g.lineWidth=r===245?9:3;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
 for(let i=0;i<60;i++){
  g.fillRect(-2,-229,4,i%5?10:23);
  if(i%5===0){g.font='bold 39px Georgia';g.textAlign='center';g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-165)}
  g.rotate(TAU/60)
 }
 for(const [ang,r] of [[-.3,128],[.041,192]]){g.save();g.rotate(ang);g.beginPath();g.moveTo(0,-r);g.lineTo(13,-41);g.lineTo(0,36);g.lineTo(-13,-41);g.closePath();g.fill();g.restore()}
});
function finial(p,x,y,z,k){
 cyl(p,brass,x,y+.24*k,z,.017*k,.6*k);ball(p,wheat,x,y+.133*k,z,.082*k);shape(p,diamond,wheat,x,y+.56*k,z,.051*k,.135*k,.051*k)
}
function clockTower(){
 const p=tower;
 soft(p,0,-.012,0,4.1,2.7,0x140d23,.72);
 box(p,wood,0,1.8,0,1.4,3.6,1.4);
 box(p,iron,0,3.34,0,1.55,1.4,1.55);
 for(const y of [.14,.38,2.18,2.56,2.74,3.99,4.07]){
  const w=y>2?1.78:1.59;
  box(p,iron,0,y,0,w,.14,w);box(p,wheat,0,y+.057,0,w+.02,.034,w+.02);
  if(y===.38||y===2.56||y===4.07)box(p,snow,0,y+.10,0,w+.035,.05,w+.035)
 }
 for(let j=0;j<4;j++){
  const f=group(p);f.rotation.y=j*PI/2;
  for(let s of [-1,1]){
   box(f,wheat,s*.66,1.32,.71,.056,1.8,.06);
   box(f,firGreen,s*.58,1.32,.71,.068,1.77,.105);
   box(f,wheat,s*.707,3.38,.783,.05,1.22,.056);
   box(f,wine,s*.62,3.38,.78,.069,1.16,.056);
  }
  for(let k=-1;k<=1;k++){
   let x=k*.266;box(f,iron,x,1.37,.72,.227,1.34,.05);
   box(f,lamp,x,1.36,.751,.149,1.18,.024);
   for(let i=0;i<5;i++)box(f,wood,x,.89+i*.24,.776,.16,.024,.06);
   glow(f,x,1.43,.81,.89,0xff9a35,.45)
  }
  for(let i=0;i<8;i++)box(f,brass,(i-3.5)*.18,2.37,.759,.08,.28,.103);
  plaque(f,clockFace,0,3.37,.797,1.10,1.10);
  hoop(f,brass,0,3.37,.799,.57,.047,false);
  glow(f,0,3.37,.82,2.24,0xff9f34,.4);
  garlandBulbs(f,-.88,.88,4.02,.91,17,.109);
  for(const s of [-1,1])line(f,wheat,[[s*.96,4.17,.96],[s*.52,4.74,.52],[0,5.74,0]],.024);
 }
 for(let i=0;i<8;i++){
  const l=1-i/8,r=1.4*l**1.49;
  mesh(p,new T.CylinderGeometry(1.4*(l-.125)**1.49,r,.203,4),firGreen,0,4.25+i*.193,0).rotation.y=.7854;
  mesh(p,new T.CylinderGeometry(r,r+.035,.044,4),i%3?snow:brass,0,4.176+i*.193,0).rotation.y=.7854;
 }
 finial(p,0,5.53,0,1.14);
 batch(p);
}
clockTower();
const booth=group(platform,1.66,0,1.14);
function terminus(){
 const p=platform;
 soft(p,0,-.012,0,6.7,4.8,0x201324,.77);
 box(p,iron,0,.135,0,5.4,.314,2.27);box(p,snow,0,.31,0,5.45,.084,2.31);
 for(let i=0;i<4;i++)box(p,wood,0,.352,1.05-i*.55,5.4,.035,.19);
 for(const x of [-2.39,0,2.39]){
  for(const s of [-1,1]){
   const z=s*.945;
   cyl(p,firGreen,x,1.31,z,.084,2.01);
   for(const y of [.44,.66,1.83,2.29])cyl(p,brass,x,y,z,.115,.079);
   for(let dir of [-1,1]){
    if(abs(x+dir*.45)>2.7)continue;
    line(p,firGreen,[[x,1.62,z],[x+dir*.24,2.11,z],[x+dir*.8,2.26,z]],.046);
    hoop(p,wheat,x+dir*.153,2.12,z,.111,.019,false)
   }
  }
  box(p,iron,x,2.27,0,.12,.115,2.63);
 }
 // Arched canopy with a scalloped brass lip and glazed strips.
 const roof=group(p,0,2.24,0);
 for(let j=0;j<16;j++){
  const a=(j+.5)/16*PI-PI*.5;
  box(roof,j%4===1?matte(0x567682):firGreen,0,.76*cos(a),1.325*sin(a),5.69, .071,.28).rotation.x=Math.atan2(.76*sin(a),1.325*cos(a));
 }
 for(let j=0;j<=10;j++){
  const x=-2.85+j*.57;
  const pts=Array.from({length:17},(_,i)=>[x,.82*sin(PI*i/16),1.36*cos(PI*i/16)]);
  line(roof,j===0||j===10?wheat:snow,pts,.037);
 }
 for(let s of [-1,1]){
  box(p,brass,0,2.28,s*1.36,5.82,.119,.108);box(p,snow,0,2.35,s*1.36,5.86,.06,.13);
  for(let j=0;j<4;j++)garlandBulbs(p,-2.82+j*1.41,-1.41+j*1.41,2.24,1.39*s,13,.12);
  box(p,firGreen,s*1.256,1.23,-.937,2.26,1.77,.157);
  box(p,lamp,s*1.256,1.37,-.83,2.079,1.02,.026);
  for(let i=-3;i<=3;i++)box(p,wood,s*1.256+i*.303,1.39,-.79,.043,1.14,.053);
  box(p,wood,s*1.256,1.52,-.79,2.16,.044,.059);glow(p,s*1.256,1.32,-.76,2.36,0xff8833,.52);
  for(let j=0;j<6;j++)box(p,wood,s*1.23,.7+j*.093,-.235-j*.095,1.72,.05,.113);
  for(let k of [.49,1.9])box(p,iron,s*k,.505,-.31,.069,.315,.093)
 }
 plaque(p,labelMat('雪  松  站'),0,2.29,1.52,2.46,.522);
 for(let s of [-1,1])finial(p,s*2.84,3.04,0,.67);
 for(let i=0;i<4;i++)trunk(p,-1.78+.41*i,.36,.75,.356,.32+.17*rand(),.31,i%2?wine:wood);
 cyl(booth,wine,0,.84,0,.214,1.068);cyl(booth,brass,0,.55,0,.229,.051);
 cyl(booth,wine,0,1.354,0,.253,.121);ball(booth,snow,0,1.409,0,.262,.077,.265);
 box(booth,coal,0,1.198,.209,.26,.062,.029);box(booth,ivory,0,.963,.211,.184,.17,.028);
 batch(p);
}
terminus();
function arrangeBanks(){
 const q=smooth((W/H-.49)/.84);
 tower.position.set(-mix(4.08,8.03,q),0,mix(-9.25,-6.48,q));tower.rotation.y=.38;tower.scale.setScalar(.79);
 platform.position.set(mix(4.03,6.96,q),0,mix(-6.32,-2.45,q));platform.rotation.y=-.57;
}
function makeTracks(){
 for(let j=0;j<113;j++){
  const a=TAU*j/113,p=group(rail,R*sin(a),.004,R*cos(a));p.rotation.y=a;
  box(p,wood,0,0,0,.118,.07,.765);
  for(const s of [-1,1]){box(p,brass,0,.038,s*.234,.159,.02,.108);if(j%4===0)ball(p,snow,0,.037,s*.346,.072,.03,.066)}
 }
 for(let s of [-1,1]){
  hoop(rail,iron,0,.073,0,R+s*.234,.045);
  hoop(rail,wheat,0,.106,0,R+s*.234,.024);
 }
 for(let j=0;j<46;j++){
  const a=TAU*j/46,r=R-.5;
  ball(rail,lamp,r*sin(a),.038,r*cos(a),.037);
  if(j%2===0)soft(rail,r*sin(a),-.005,r*cos(a),.73,.66,0xff9826,.68,true)
 }
 batch(rail);
}
makeTracks();

// Contact shadows and amber pools keep the miniatures grounded on the plateau.
const pools=group();
for(const o of [tower,platform]){
 const w=o===tower?1.15:2.35;
 for(let j=-1;j<=1;j++){
  soft(o,j*w*.79,-.004,1.1,w*1.48,2.15,0x160e23,.61);
  soft(o,j*w*.73,-.001,1.62,w*1.71,2.4,0xff9a34,.51,true);
 }
}
for(const p of gifts.children){
 if(!p.isGroup)continue;
 soft(p,0,-.008,.07,1.13,.91,0x1e101f,.93)
}
for(const p of forest.children){
 if(!p.isGroup||Math.hypot(p.position.x,p.position.z)>10.3)continue;
 const x=p.position.x,z=p.position.z;
 soft(pools,x,-.014,z,2.3,2.06,0x172039,.79);
}
const festoon=group();
for(const side of [-1,1]){
 // A sagging cable joins the lampposts beside the track.
 const post=(x,z,h)=>{
  const p=group(festoon,side*x,0,z);
  cyl(p,iron,0,h*.5,0,.043,h);cyl(p,iron,0,.27,0,.095,.56);
  for(const y of [.155,.53,h-.16,h+.234])cyl(p,brass,0,y,0,y>1?.194:.105,.036);
  box(p,cream,0,h+.036,0,.238,.375,.238);
  for(let x of [-.123,.123])for(let z of [-.123,.123])cyl(p,coal,x,h+.036,z,.016,.394);
  mesh(p,new T.ConeGeometry(.308,.263,4),iron,0,h+.38,0).rotation.y=.7854;
  mesh(p,new T.ConeGeometry(.267,.25,4),snow,0,h+.43,0).rotation.y=.7854;
  ball(p,brass,0,h+.575,0,.033);
  glow(p,0,h+.04,.11,1.8,0xffa342,.93);
  soft(p,0,-.006,0,3.52,2.84,0xffad4f,.61,true);soft(p,0,0,0,.75,.52,0x170f2e,.82)
 };
 post(5.81,2.38,1.65);post(8.56,.17,2.15);
 const path=Array.from({length:23},(_,j)=>{
  const t=j/22;
  const pt=[side*(5.81+2.75*t),1.42+.5*t-.54*sin(PI*t),2.38-t*2.21];
  if(j>0&&j<22){ball(festoon,cream,...pt,.034);if(j%3===0)glow(festoon,...pt,.42,0xffac42,.74)}
  return pt;
 });
 line(festoon,iron,path,.014)
}
batch(festoon);
let wishTag=null;
function hangWish(word){
 if(wishTag){
  wishTag.traverse(o=>{
   if(!o.isMesh)return;
   if(o.geometry.type==='TubeGeometry'||o.geometry.type==='PlaneGeometry')o.geometry.dispose();
   if(o.material.map&&o.material.map!==fuzz){o.material.map.dispose();o.material.dispose()}
  });
  wishTag.removeFromParent()
 }
 const p=wishTag=group(pine,.084,3.2,1.495);
 line(p,brass,[[0,.456,0],[0,.63,-.19],[0,.81,-.59]],.018);
 box(p,wine,0,0,0,.465,.85,.057);
 const mat=paint(256,480,(g,w,h)=>{
  g.fillStyle='#a41824';g.fillRect(0,0,w,h);g.lineWidth=6;g.strokeStyle='#ffcd79';
  g.strokeRect(11,11,w-22,h-22);g.font='156px "STKaiti","KaiTi",serif';g.textAlign='center';
  g.fillStyle='#ffefbf';g.fillText(word[0],128,208);g.fillText(word[1],128,376)
 });
 plaque(p,mat,0,0,.033,.459,.838);
 shape(p,ring,gold,0,.456,0,.083);
 cyl(p,wine,0,-.565,0,.065,.248);ball(p,wheat,0,-.493,0,.062)
}
