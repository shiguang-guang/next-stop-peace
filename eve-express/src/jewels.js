// A pocket-watch dial, a railway of warm windows and punched ticket stubs.
const gold=new T.MeshStandardMaterial({color:0xffce64,roughness:.31,metalness:.32,emissive:0x653610});
const ring=new T.TorusGeometry(1,.084,7,40),diamond=new T.OctahedronGeometry();
const outline=new T.Shape();
for(let i=0;i<=10;i++){
 const r=i%2?.46:1,angle=PI*i/5;
 if(!i)outline.moveTo(0,1);else outline.lineTo(r*sin(angle),r*cos(angle))
}
const starMesh=new T.ExtrudeGeometry(outline,{depth:.11,bevelThickness:.1,bevelSize:.06,bevelSegments:2});
const crown=group(pine,0,starHeight,0),starTop=group(crown);
shape(starTop,starMesh,gold,0,0,0,.295);
shape(starTop,starMesh,cream,0,0,.072,.206);
const halo=glow(crown,0,0,0,1.42,0xffac48,.62);
hoop(crown,gold,0,0,-.03,.361,.011,false);
for(let i=0;i<12;i++){
 const a=TAU*i/12;
 box(crown,cream,.38*sin(a),.38*cos(a),0,.014,i%3?.046:.099,.016).rotation.z=-a
}
batch(crown);
const windows=plain(0xffca67),windowHalo=[],trainLights=group(spruce);
const red=new T.MeshStandardMaterial({color:0xc52324,roughness:.38,metalness:.18,emissive:0x420410});
const blue=matte(0x105567);
const route=Array.from({length:349},(_,i)=>spiral(i/348));
for(const y of [-.081,.081])line(trainLights,gold,route.map(([x,p,z])=>[x,p+y,z]),.013);
let length=0;
for(let i=1;i<route.length;i++)length+=V(...route[i]).distanceTo(V(...route[i-1]));
const railPath=new T.CatmullRomCurve3(route.map(p=>V(...p)));
railPath.arcLengthDivisions=720;
for(let i=0,n=Math.floor(length/.39);i<n;i++){
 const center=(i+.5)/n,point=railPath.getPointAt(center),tangent=railPath.getTangentAt(center);
 const seg=group(trainLights,...point.toArray());
 seg.rotation.order='YXZ';
 seg.rotation.y=Math.atan2(-tangent.z,tangent.x);
 seg.rotation.z=Math.asin(tangent.y);
 box(seg,(i%9)<6?red:blue,0,0,0,.37,.153,.063);
 for(const x of [-.103,0,.103]){
  box(seg,windows,x,.01,0,.077,.075,.068);
  box(seg,cream,x,.03,0,.077,.021,.073)
 }
 if(i%3===0)windowHalo.push(glow(seg,0,.006,.048,.58,0xffc476,.67))
}
const stub=paint(340,186,(g,w,h)=>{
 g.fillStyle='#ffe0a2';g.fillRect(0,0,w,h);
 g.strokeStyle=g.fillStyle='#aa2426';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);
 g.font='bold 80px Georgia';g.fillText('1224',38,119);
 g.fillRect(25,20,190,16);g.fillRect(25,h-36,190,16);
 for(let y=24;y<h;y+=21)g.fillRect(240,y,6,11);
 g.beginPath();g.arc(284,94,26,0,TAU);g.fill();
 g.globalCompositeOperation='destination-out';
 for(const x of [0,w]){g.beginPath();g.arc(x,h/2,22,0,TAU);g.fill()}
});
stub.side=T.DoubleSide;stub.transparent=false;
const stubGeo=new T.PlaneGeometry(.32,.175),trinkets=group(spruce);
for(let tier=1;tier<=8;tier++){
 const t=tier/9.2,n=tier*2+3;
 for(let i=0;i<n;i++){
  const a=TAU*(i/n+tier*.216),r=.17+t*2.32;
  const p=group(trinkets,r*sin(a),6.02-5.58*t+noise()*.17,r*cos(a));
  p.rotation.y=a;p.rotation.z=noise()*.34;
  cyl(p,gold,0,.116,0,.007,.12);
  if(i%4===0)mesh(p,stubGeo,stub);
  else if(i%4===2)shape(p,starMesh,gold,0,0,0,.103);
  else{ball(p,i%3?red:gold,0,0,0,.092);ball(p,cream,-.03,.039,.077,.016)}
 }
}
batch(trinkets);batch(trainLights);
function tickSilk(t){
 const head=age/2.7;
 windowHalo.forEach((s,i)=>{
  const u=i/windowHalo.length;
  s.material.opacity=.46+.16*sin(i*.63+t*2)+(quiet?0:.38*max(0,1-abs(u-head)*15))
 })
}
