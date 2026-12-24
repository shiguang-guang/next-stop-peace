function resize(){
 W=innerWidth;H=innerHeight;D=min(devicePixelRatio||1,2,2230/max(W,H));
 renderer.setPixelRatio(D);renderer.setSize(W,H,false);arrangeBanks();
 if(view==='walk'){
  if(arrival)stopAt(arrival);
  else if(!canWalk(traveler.x,traveler.z))Object.assign(traveler,{x:0,z:7.7,yaw:0,pitch:.23})
 }
}
addEventListener('resize',resize);
function drawWorld(){
 positionTrain(mileage,phase);
 lakeWater.material.uniforms.time.value=phase;
 fallen.position.y=.238+.048*sin(phase*1.9);
 fallen.rotation.y=.36*sin(phase*1.1);
 const nearLake=1-smooth((cam.position.distanceTo(dreamLake.position)-4.5)/4);
 sky.material.uniforms.atLake.value=nearLake;
 const a=Math.atan2(cam.position.x,cam.position.z);
 skyShow(phase,H*D/650,age,a,W/H);
 renderer.render(scene,cam)
}
function advance(dt){
 sim+=dt;phase=quiet?0:sim;age=sim-timeLit;
 if(!panel.open&&view==='walk')stepWalk(dt);
 const running=view==='ride'||rolling&&!quiet;
 const target=running?(view==='ride'?1.57:1.91):0;
 velocity=mix(velocity,target,1-Math.exp(-dt*1.38));mileage+=velocity*dt;
 if(view==='ride'&&mileage-rideStart>=TAU*R){
  go('tree');notify('列车到站，祝你一路平安。')
 }
 updateCamera();
 const [x,y,z]=project(V(0,starHeight,0)),b=$('#star');
 b.style.left=x+'px';b.style.top=y+'px';b.hidden=z>1||y<0||y>H;
 if(age>6.6)body.classList.remove('celebrate');
 drawWorld()
}
let previous=-1,first=true;
function frame(ms){
 if(!document.hidden&&!panel.open&&(previous<0||ms-previous>=16)){
  const dt=previous<0?0:min(.105,(ms-previous)*.001);previous=ms;
  if(!quiet||first||view!=='tree'||tween||drag||age<.3)advance(dt);
  else {sim+=dt;age=sim-timeLit}
  first=false
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{previous=-1;clearInput()});
panel.addEventListener('close',()=>{previous=-1;first=true});
for(const event of ['click','wheel','resize','pointermove','keydown'])addEventListener(event,()=>{first=true});
palette();resize();fall.density.value=.47;setBar();advance(0);
$('#loading').remove();requestAnimationFrame(frame);
