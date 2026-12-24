const symbols={
 snow:'M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
 weather:'M6 15a4 4 0 0 1-.6-7.9 6.6 6.6 0 0 1 12.7 1A3.5 3.5 0 1 1 18 15H6Zm1 3v1m5-1v3m5-3v1',
 frame:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.6',
 fir:'M12 2 6 9h3l-5 5h4l-5 5h18l-5-5h4l-5-5h3ZM12 19v3',
 steps:'M3 20c4-5 10-1 12-5s-8-4-7-8c.2-1.8 2-3.3 4-3.3M17 2a4 4 0 0 0-4 4c0 3 4 6 4 6s4-3 4-6a4 4 0 0 0-4-4ZM17 5v1.5M10 21h11',
 spark:'M10 2Q11 11 19 12Q11 13 10 22Q9 13 1 12Q9 11 10 2ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5',
 train:'M5 16V7q0-3 3-3h8q3 0 3 3v9q0 2-2 2H7q-2 0-2-2ZM5 11h14M12 4v7M8 14.5h1m6 0h1M5 22l3.5-4m7 0L19 22M7 20.5h10M10 1.5h4',
 ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 5v2m0 4v2m0 4v2M6 10h5m-5 4h3',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',
 clock:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 6v6l4 3',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[id]+'"/></svg>';
for(const el of document.querySelectorAll('[data-i]'))el.outerHTML=icon(el.dataset.i);
const body=document.body, panel=$('#panel'), inside=$('#inside');
const walkers=new Set(),fingers=new Map(),joy={x:0,y:0};
const traveler={x:0,z:7.7,yaw:0,pitch:.24};
let orbit=0,lift=0,zoom=1,view='tree',rideSide=0,rideStart=0,turn=0,tilt=0;
let arrival='',timeLit=-100,snowLevel=1,drag=null,tween=null,styleNo=0;
function notify(message,ms=2300){
 const el=$('#message');clearTimeout(notify.timer);
 el.textContent=message;el.classList.toggle('on',!!message);
 notify.timer=setTimeout(()=>el.classList.remove('on'),ms)
}
function clearInput(){
 walkers.clear();fingers.clear();drag=null;joy.x=joy.y=0;
 $('#stick i').style.transform='';
}
function modal(title,html){
 clearInput();notify('');inside.innerHTML='<h2 id="heading">'+title+'</h2>'+html;
 if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function closePanel(){panel.close()}
$('#close').onclick=closePanel;
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const b=panel.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()
});
panel.onclose=()=>{if(!panel.open)inside.replaceChildren()};
function depart(greeting){
 if(view!=='tree')go('tree');
 timeLit=sim;rolling=true;notify('');
 $('#depart span').textContent='再放烟花';
 $('#blessing').textContent=typeof greeting==='string'?greeting:'今晚先歇一会儿，愿你一路平安。';
 body.classList.add('celebrate');
 if(quiet){body.classList.remove('celebrate');notify('树已点亮，今晚好好歇一会儿。')}
}
function homePose(aspect,az=0,magnify=1,up=0){
 const distance=max(H<620?18.74:17.07,8.32/aspect)/magnify;
 const target=V(0,3.16,0);
 return [V(distance*sin(az),3.16+distance*.1+up,distance*cos(az)),target,41]
}
function setView(eye,target,fov,aspect){
 cam.position.copy(eye);cam.fov=fov;cam.aspect=aspect;cam.updateProjectionMatrix();
 cam.lookAt(target);cam.updateMatrixWorld();sky.position.copy(eye)
}
function cameraPose(){
 const q=traveler;
 if(view==='walk'){
  const eye=V(q.x,1.51,q.z);
  return [eye,eye.clone().add(V(sin(q.yaw)*cos(q.pitch),sin(q.pitch),-cos(q.yaw)*cos(q.pitch))),61];
 }
 if(view==='ride'){
  const a=mileage/R-.56,outer=rideSide===1;
  const r=outer?4.88:4.42;
  const eye=V(r*sin(a),outer?2.47:1.79,r*cos(a));
  const yaw=a-(outer?0:.945)+turn;
  const dir=V(-sin(yaw),Math.tan((outer?.19:.075)+tilt),-cos(yaw));
  return [eye,eye.clone().add(dir),outer?77:68]
 }
 return homePose(W/H,orbit,zoom,lift)
}
function walkHint(){return matchMedia('(pointer:coarse)').matches?'推摇杆行走，划动环顾':'WASD 行走 · 拖动环顾'}
function setBar(){
 $('#modeBar').hidden=view==='tree';$('#roam').hidden=view!=='walk';body.classList.toggle('away',view!=='tree');
 $('#alternate').innerHTML=view==='walk'?icon('steps')+'站点':icon('frame')+(rideSide?'看车头':'看树下');
 $('#directions').textContent=walkHint();$('#directions').classList.remove('lake-note')
}
function go(which){
 clearInput();notify('');closePanel();
 if(!quiet)tween={start:sim,position:cam.position.clone(),rotation:cam.quaternion.clone(),fov:cam.fov};
 view=which;turn=tilt=0;
 if(which==='ride'){rolling=true;rideStart=mileage;rideSide=0}
 if(which==='tree'){orbit=lift=0;zoom=1}
 setBar()
}
function updateCamera(){
 const [eye,look,fov]=cameraPose();
 setView(eye,look,fov,W/H);
 if(tween){
  const k=smooth((sim-tween.start)/.87);
  if(k===1)tween=null;
  else{
   cam.position.lerp(tween.position,1-k);
   if(tween.position.distanceTo(eye)>6)cam.position.y+=sin(PI*k)*max(0,8.4-cam.position.y);
   cam.quaternion.slerp(tween.rotation,1-k);cam.fov=mix(tween.fov,cam.fov,k);
   cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)
  }
 }
}
function switchRide(){rideSide=1-rideSide;turn=tilt=0;setBar()}
function stopAt(id){
 if(id==='tree'){go('tree');return}
 if(id==='lake'){
  const pos=dreamLake.localToWorld(V(0,0,3.35)),q=traveler,point=dreamLake.position;
  arrival='lake';q.x=pos.x;q.z=pos.z;
  q.yaw=Math.atan2(point.x-pos.x,pos.z-point.z);q.pitch=-.139;
  go('walk');return
 }
 const obj=id==='tower'?tower:platform;
 const pos=obj.position.clone();
 const gap=id==='tower'?5.61:6.05;
 const radius=5.48,base=pos.length();
 const alpha=Math.acos(clamp((base*base+radius*radius-gap*gap)/(2*radius*base),-1,1));
 const angle=Math.atan2(pos.x,pos.z)+(id==='tower'?alpha:-alpha);
 pos.set(radius*sin(angle),0,radius*cos(angle));
 arrival=id;
 // The footpath always stays on the far side of the rails.
 const q=traveler;q.x=pos.x;q.z=pos.z;
 const point=id==='tower'?obj.position:obj.localToWorld(V(0,2.29,1.52));
 q.yaw=Math.atan2(point.x-pos.x,pos.z-point.z);
 q.pitch=id==='tower'?.133:.021;
 go('walk')
}
function stops(){
 const opts=[['tower','clock','雪山钟楼','看钟面，许个平安愿'],['platform','ticket','雪松站','给朋友印一张纪念车票'],['tree','fir','树下','回到起点，看灯光与烟火'],['lake','spark','弧光湖','听说，有颗星星落进了水里']];
 modal('沿途停靠',opts.map(([id,s,title,note])=>'<button class="stationStop" data-stop="'+id+'">'+icon(s)+'<span>'+title+'<small>'+note+'</small></span>'+icon('right')+'</button>').join(''));
 for(const b of inside.querySelectorAll('[data-stop]'))b.onclick=()=>stopAt(b.dataset.stop)
}
function walkTarget(){
 const q=traveler;
 const dist=m=>Math.hypot(q.x-m.position.x,q.z-m.position.z);
 if(arrival==='lake'||dist(dreamLake)<4.15)return ['拾起星光',openDream];
 if(arrival==='tower'||dist(tower)<4.84)return ['许个愿',walkTargetClock];
 if(arrival==='platform'||dist(platform)<4.69)return ['领车票',openTicket];
 if(Math.hypot(q.x,q.z)<6.18)return ['上车',()=>go('ride')];
 return ['去钟楼',()=>stopAt('tower')];
}
function canWalk(x,z){
 const d=Math.hypot(x,z);
 if(Math.hypot(abs(x)-5.81,z-2.38)<.32)return false;
 if(d<4.94||d>10.45)return false;
 const local=dreamLake.worldToLocal(V(x,0,z)),waterX=local.x/3.89,waterZ=local.z/2.41;
 if(waterX*waterX+waterZ*waterZ<1.04)return false;
 for(const [b,w,l] of [[tower,1.09,1.09],[platform,2.96,1.63]]){
  const v=b.worldToLocal(V(x,0,z));if(abs(v.x)<w&&abs(v.z)<l)return false
 }
 return true
}
function stepWalk(dt){
 const q=traveler,held=(a,b)=>Number(walkers.has(a))-Number(walkers.has(b));
 const dx=joy.x+held('KeyD','KeyA'),dy=joy.y+held('KeyW','KeyS'),k=dt*2.83/max(1,Math.hypot(dx,dy));
 if(dx||dy)arrival='';
 q.yaw+=held('ArrowRight','ArrowLeft')*dt*1.8;
 q.pitch=clamp(q.pitch+held('ArrowUp','ArrowDown')*dt,-.95,1.19);
 const x=q.x+k*(cos(q.yaw)*dx+sin(q.yaw)*dy),z=q.z+k*(sin(q.yaw)*dx-cos(q.yaw)*dy);
 if(canWalk(x,q.z))q.x=x;if(canWalk(q.x,z))q.z=z;
 const atLake=arrival==='lake'||Math.hypot(traveler.x-dreamLake.position.x,traveler.z-dreamLake.position.z)<4.15,[name]=walkTarget(),hint=atLake?'愿今晚，梦里不考试。':walkHint(),directions=$('#directions');
 if(directions.textContent!==hint)directions.textContent=hint;directions.classList.toggle('lake-note',atLake);
 if($('#goto').textContent!==name)$('#goto').textContent=name
}
$('#goto').onclick=()=>walkTarget()[1]();
$('#home').onclick=()=>go('tree');
$('#alternate').onclick=()=>view==='walk'?stops():switchRide();
$('#explore').onclick=()=>go('walk');$('#ride').onclick=()=>go('ride');
$('#depart').onclick=$('#star').onclick=depart;$('#ticket').onclick=openTicket;
$('#style').onclick=()=>{
 const looks=[['暖金车窗',0],['冰蓝车窗',1],['莓红车窗',2]];
 const [name,colour]=looks[styleNo=(styleNo+1)%3];
 tint=colour;palette();notify(name,1500)
};
$('#weather').onclick=()=>{
 snowLevel=(snowLevel+1)%3;fall.density.value=[-1,.47,1][snowLevel];
 notify(['雪停了','小雪','大雪'][snowLevel],1300)
};
function clean(on){body.classList.toggle('clean',on);$('#restore').hidden=!on}
$('#clean').onclick=()=>clean(true);$('#restore').onclick=()=>clean(false);
$('#help').onclick=()=>{
  modal('乘车指南','<p>点树顶的星，列车就会带着礼物出发。拖动画面环顾山谷，滚轮或双指缩放。</p><p>点车头乘车，途中可以转身看树。漫游时用摇杆或 WASD 行走，也可以点「站点」去钟楼许愿，把心愿挂到树上。</p><p>在雪松站给朋友写张车票。还有一颗星星，落在了弧光湖。期末周也可以在钟楼下给自己许一个「先歇一会儿」的愿。两种小票都只在本机生成，由你决定是否保存或分享。</p><div class="row"><button id="reset">回正视角</button><button class="primary" id="seeStops">去看站点</button></div>');
 $('#reset').onclick=()=>go('tree');$('#seeStops').onclick=stops
};
const stick=$('#stick');
function steer(e){
 const r=stick.getBoundingClientRect(),half=r.width/2,x=e.clientX-r.left-half,y=e.clientY-r.top-half;
 const length=max(Math.hypot(x,y),half*.65);
 joy.x=x/length;joy.y=-y/length;$('#stick i').style.transform='translate('+joy.x*half*.64+'px,'+(-joy.y)*half*.64+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
stick.onlostpointercapture=()=>{joy.x=joy.y=0;$('#stick i').style.transform=''};
function tap(x,y){
 if(body.classList.contains('clean')){clean(false);return}
 if(view==='ride'){switchRide();return}
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);
 const hit=ray.intersectObjects([tower,platform,dreamLake,...train.map(o=>o.base),spruce,crown,gifts],true)
  .find(i=>i.object.isMesh&&i.object.material.map!==fuzz);
 let obj=hit?.object;
 while(obj&&obj.parent!==scene)obj=obj.parent;
 if(obj===tower){if(view==='walk')walkTargetClock();else stopAt('tower');return}
 if(obj===platform){openTicket();return}
 if(obj===dreamLake){if(view==='walk'&&walkTarget()[1]===openDream)openDream();else stopAt('lake');return}
 if(train.some(o=>o.base===obj)){go('ride');return}
 if(obj===gifts){openTicket();return}
 if(obj===pine||ray.ray.intersectsSphere(new T.Sphere(V(0,2.48,0),1.86)))depart()
}
function walkTargetClock(){
 const wishes=[['平安','愿惦记的人，岁岁平安。'],['相见','愿下一趟列车，开往我们相见的那天。'],['顺遂','愿新一年的路，比想象中更顺。'],['先歇一会儿','复习辛苦了，今晚先停靠一会儿。']];
 modal('钟楼下的心愿','<p>挑一个心愿，挂在树上。车票也会带上这句话。</p>'+wishes.map(([name,note],i)=>'<button class="stationStop" data-wish="'+i+'">'+icon('spark')+'<span>'+name+'<small>'+note+'</small></span>'+icon('right')+'</button>').join(''));
 for(const b of inside.querySelectorAll('[data-wish]'))b.onclick=()=>{
  const [name,note]=wishes[Number(b.dataset.wish)];lineText=note;
  hangWish(name);go('tree');depart(note)
 }
}
const gap=()=>{const [a,b]=fingers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 drag={x:e.clientX,y:e.clientY,changed:fingers.size>1,last:gap()}
};
cv.onpointermove=e=>{
 if(!drag||!fingers.has(e.pointerId))return;
 const x=e.clientX,y=e.clientY,dx=x-drag.x,dy=y-drag.y;
 fingers.set(e.pointerId,{x,y});
 if(fingers.size>=2){
  const d=gap();if(view==='tree'&&d>5&&drag.last>5)zoom=clamp(zoom*d/drag.last,.74,1.62);
  drag.last=d;drag.changed=true;return
 }
 if(!drag.changed&&Math.hypot(dx,dy)<5)return;
 drag.changed=true;drag.x=x;drag.y=y;
 if(view==='walk'){traveler.yaw+=dx*.005;traveler.pitch=clamp(traveler.pitch+dy*.004,-.95,1.19)}
 else if(view==='ride'){turn-=dx*.005;tilt=clamp(tilt+dy*.004,-.72,.81)}
 else{orbit-=dx*4.15/W;lift=clamp(lift+dy*12/H,-3,5.4)}
};
cv.onpointerup=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.delete(e.pointerId);
 if(drag&&!drag.changed)tap(e.clientX,e.clientY);
 const p=fingers.values().next().value;
 drag=p?{...p,changed:true,last:0}:null
};
cv.onpointercancel=clearInput;
cv.onwheel=e=>{e.preventDefault();if(view==='tree')zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.74,1.62)};
addEventListener('keydown',e=>{
 if(panel.open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){if(body.classList.contains('clean'))clean(false);else go('tree');return}
 if(e.code==='KeyW'&&view==='tree')go('walk');
 if(view==='walk')walkers.add(e.code);
 if(e.repeat)return;
 if(e.code==='KeyM')stops();
 if(e.code==='KeyE'&&view==='walk')walkTarget()[1]();
 if(e.code==='Space'&&e.target===body){e.preventDefault();if(view==='tree')depart();else if(view==='ride')switchRide()}
});
addEventListener('keyup',e=>walkers.delete(e.code));addEventListener('blur',clearInput);

