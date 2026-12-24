// The engine and carriages are tangent to the same curve, offset by arc length.
const train=[],wheels=[],rods=[],vapor=[],headMat=plain(0xfff5cf);
let mileage=.195*R, velocity=0, rolling=false;
const enamel=new T.MeshStandardMaterial({color:0xc41122,metalness:.18,roughness:.33,emissive:0x360709});
const polished=new T.MeshStandardMaterial({color:0xffbf5c,roughness:.34,metalness:.27,emissive:0x6c360e});
function pipe(p,m,x,y,z,r,h){const part=cyl(p,m,x,y,z,r,h);part.rotation.z=PI/2;return part}
function drum(p,m,x,y,z,r,h){const part=cyl(p,m,x,y,z,r,h);part.rotation.x=PI/2;return part}
function wheel(p,x,s,r){
 const z=s*.25,y=.127+r;
 drum(p,iron,x,y,z,r,.084);drum(p,enamel,x,y,z+s*.043,.85*r,.015);
 drum(p,coal,x,y,z+s*.057,.7*r,.014);drum(p,wheat,x,y,z+s*.084,.23*r,.037);
 const spin=group(p,x,y,z+s*.071);
 for(let i=0;i<5;i++)box(spin,polished,0,0,0,.017,r*1.52,.012).rotation.z=i*PI/5;
 batch(spin);wheels.push({spin,r});
}
function carriage(index,offset,len){
 const engine=index===0,wagon=index===3,base=group(),p=group(base);
 train.push({base,offset});
 soft(base,0,-.009,0,len*1.26,1.36,0x140c1f,.88);
 box(p,iron,0,.432,0,len,.162,.71);box(p,polished,0,.519,0,len+.018,.035,.743);
 box(p,coal,0,.368,0,len+.27,.067,.092);
 for(let s of [-1,1]){
  box(p,enamel,0,.407,s*.353,len,.092,.065);
  for(let x of [-.314,.314])if(!engine)wheel(base,x*len,s,.147);
  if(engine){
   for(let x of [-.585,-.152,.281])wheel(base,x,s,.201);
   wheel(base,.699,s,.124);
   const bar=group(base,0,0,s*.355);rods.push({bar,s});
   box(bar,ivory,-.152,.325,0,.926,.038,.026);
   for(let x of [-.585,-.152,.281])drum(bar,polished,x,.325,0,.042,.046);
  }
 }
 if(engine){
  // Boiler with gold hoops, fluted chimney, headlamp and a little pilot.
  pipe(p,enamel,.264,.803,0,.286,1.043);
  pipe(p,coal,.723,.803,0,.293,.288);
  for(let x of [-.2,.109,.435,.604,.856])pipe(p,polished,x,.803,0,.302,.034);
  pipe(p,iron,.882,.803,0,.237,.037);
  pipe(p,polished,.917,.819,0,.14,.08);pipe(p,headMat,.963,.819,0,.105,.023);
  glow(base,1.011,.824,0,.98,0xffad41,.91);
  soft(base,1.35,-.003,0,2.23,1.15,0xffac4a,.68,true);
  for(let i=-3;i<=3;i++)box(p,enamel,1.01,.367,i*.114,.044,.36,.039).rotation.z=.67;
  box(p,polished,1.116,.236,0,.068,.051,.793);
  cyl(p,iron,.65,1.226,0,.098,.348);
  mesh(p,new T.CylinderGeometry(.162,.098,.185,16),coal,.65,1.43,0);
  for(let y of [1.102,1.353,1.509])cyl(p,polished,.65,y,0,y>1.42?.181:.12,.048);
  cyl(p,brass,.17,1.108,0,.111,.203);ball(p,polished,.17,1.214,0,.11,.084,.11);
  box(p,enamel,-.561,.947,0,.663,.828,.737);
  for(let s of [-1,1]){
   box(p,polished,-.569,1.117,s*.368,.444,.339,.021);
   box(p,cream,-.569,1.117,s*.387,.39,.282,.024);
   box(p,wood,-.569,1.117,s*.404,.028,.292,.018);
   box(p,cream,-.561+s*.335,1.174,0,.025,.175,.504);
   box(p,iron,-.565,1.174,0,.746,.18,.036);
   glow(base,-.53,1.136,s*.423,.663,0xffb044,.61);
   const badge=plaque(p,labelMat('1224','#ffdb88','#361c21',124),-.561,.765,s*.38,.471,.145);if(s<0)badge.rotation.y=PI;
   pipe(p,brass,.217,.731,s*.292,.022,.886);
   pipe(p,iron,.6,.532,s*.302,.074,.393);
  }
  box(p,iron,-.56,1.384,0,.898,.105,.914);
  box(p,polished,-.56,1.346,0,.914,.025,.925);
  ball(p,snow,-.56,1.44,0,.442,.056,.45)
 }else if(!wagon){
  const m=index===1?firGreen:enamel;
  box(p,m,0,.871,0,len-.058,.731,.769);
  for(let s of [-1,1]){
   box(p,polished,0,.749,s*.389,len-.076,.036,.025);
   box(p,ivory,0,1.0,s*.383,len-.164,.425,.025);
   box(p,lamp,0,.99,s*.402,len-.198,.361,.022);
   for(let i=-2;i<=2;i++){
    const x=i*(len-.182)/5;
    box(p,cream,x,1.015,s*.417,(len-.182)/5-.05,.272,.01);
    if(i<2)box(p,m,x+.1*(len-.182),1.006,s*.412,.049,.445,.047);
    if(i%2===0)glow(base,x,1.015,s*.439,.716,0xff9537,.58);
    shape(p,starMesh,wheat,x,.645,s*.398,.055);
   }
   box(p,wood,0,1.113,s*.426,len-.13,.022,.012);
   box(p,cream,s*(len/2-.024),.988,0,.031,.245,.47);
  }
  box(p,iron,0,1.273,0,len+.042,.11,.916);
  box(p,polished,0,1.233,0,len+.044,.031,.934);
  ball(p,snow,0,1.316,0,len*.531,.091,.478);
 }else{
  for(let s of [-1,1]){
   for(let k=0;k<3;k++)box(p,wood,0,.552+k*.094,s*.373,len,.078,.045);
   for(let k=-1;k<=1;k++)box(p,brass,k*len*.47,.657,s*.394,.039,.343,.049);
   box(p,enamel,s*len*.48,.636,0,.05,.295,.763);
  }
  for(let j=0;j<3;j++)trunk(p,(j-1)*.438,.56,0,.399,.46+rand()*.312,.572,[wine,firGreen,ivory][j],j===2?wine:wheat);
  ball(p,lamp,-len*.52,.699,0,.057)
 }
 batch(p);
}
carriage(0,0,1.818);carriage(1,1.978,1.657);carriage(2,3.831,1.657);carriage(3,5.58,1.393);
const puff=radial([[0,.74],[.4,.59],[.74,.24],[1,0]]);
for(let j=0;j<23;j++){
 const s=new T.Sprite(new T.SpriteMaterial({map:puff,depthWrite:false,color:0xfff3ea,transparent:true}));
 scene.add(s);vapor.push(s);
}
function positionTrain(distance,t){
 for(const {base,offset} of train){
  const a=(distance-offset)/R;
  base.position.set(R*sin(a),0,R*cos(a));base.rotation.y=a;
 }
 for(const {spin,r} of wheels)spin.rotation.z=-distance/r;
 for(const {bar,s} of rods){
  const a=distance/.201+s*PI*.25;
  bar.position.x=.106*sin(a);bar.position.y=.106*cos(a)
 }
 for(const [i,s] of vapor.entries()){
  const u=(t*.47+i*.618)%1,a=(distance+.65-u*velocity*1.68)/R;
  s.position.set(R*sin(a)-u*.87+.145*sin(i+u*6)*u,1.511+u*1.73,R*cos(a)+u*sin(i*17)*.236);
  s.scale.setScalar(.195+u*.76);
  s.material.opacity=(.23+.069*sin(i*8))*(1-u)**1.4;
 }
}
