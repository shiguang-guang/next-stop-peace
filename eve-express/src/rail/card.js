// Draw a fresh 3:4 print. Render the mountain and the engine at portrait resolution,
 // independent of the user's current viewport, then restore the running scene.
let receiver='给每一位朋友',lineText=gift.wishes[0],signature='',ticketUrl='';
function releaseTicket(){
 if(ticketUrl)URL.revokeObjectURL(ticketUrl);
 ticketUrl=''
}
panel.addEventListener('close',releaseTicket);
function printScene(){
 const canvas=tile(1080,1056),g=canvas.getContext('2d');
 const oldW=W,oldH=H,oldD=D;
 const viewCam=cam.clone(),priorAge=age;
 try{
  W=1080;H=1056;D=1;
  renderer.setPixelRatio(1);renderer.setSize(W,H,false);arrangeBanks();platform.position.set(5.34,0,-4.55);tower.position.set(-6.76,0,-8.22);
  setView(...homePose(W/H,0,1.025),W/H);
  positionTrain(R*.284,1.72);age=3.6;
  skyShow(phase,H/650,age,0,W/H);
  renderer.render(scene,cam);g.drawImage(cv,0,0)
 }finally{
  W=oldW;H=oldH;D=oldD;age=priorAge;
  renderer.setPixelRatio(D);renderer.setSize(W,H,false);arrangeBanks();
  cam.copy(viewCam);cam.updateMatrixWorld();sky.position.copy(cam.position);
  drawWorld();
 }
 return canvas
}
function makeTicket(){
 const c=tile(1080,1440),g=c.getContext('2d');
 const ink='#292740',rust='#ad3030',golden='#fddeb0',iv='#fff0cf';
 const serif='"STZhongsong","Songti SC",SimSun,serif',kai='"STKaiti","KaiTi","Kaiti SC",serif';
 const write=(s,x,y,size,face,colour,limit=930,align='center',weight='normal')=>{
  g.fillStyle=colour;g.font=weight+' '+size+'px '+face;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,limit)
 };
 function rule(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function seal(){
  g.save();g.translate(888,1214);g.rotate(-.27);g.strokeStyle=rust;g.globalAlpha=.87;
  for(let r of [103,95,68]){
   g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=r===103?5:2;g.stroke()
  }
  g.fillStyle='#fff0d0';g.fillRect(-93,-32,186,64);
  for(let y of [-32,32])rule(-96,y,192,3,rust);
  write('平 安',0,1,44,serif,rust,168,'center','bold');write('12.24',0,-52,23,'Georgia',rust);
  write('✦',0,52,27,'Georgia',rust);
  const name='LAKE SIDE STATION';
  for(let i=0;i<name.length;i++){g.save();g.rotate((i-8)*.147);write(name[i],0,-81,16,'Georgia',rust);g.restore()}
  g.restore()
 }
 g.fillStyle='#f9e9c9';g.fillRect(0,0,1080,1440);
 const noiseCanvas=g.getImageData(0,1056,1080,384),data=noiseCanvas.data;
 for(let j=0;j<data.length;j+=4){const a=7*Math.random()-3.5;for(let s=0;s<3;s++)data[j+s]+=a}g.putImageData(noiseCanvas,0,1056);
 g.drawImage(printScene(),0,0);
 const shade=g.createLinearGradient(0,0,0,1056);
 for(let [k,v] of [[0,'#050f36ac'],[.27,'#08133700'],[.79,'#08122400'],[1,'#0a112ee6']])shade.addColorStop(k,v);
 g.fillStyle=shade;g.fillRect(0,0,1080,1056);
 g.strokeStyle='#ffd796a9';g.lineWidth=2;g.strokeRect(26,26,1028,1006);
 g.shadowBlur=18;g.shadowColor='#161126';
 write('下一站，平安',540,107,84,'"STXingkai",'+kai,iv);
 write('A   Q U I E T   W I N T E R   R I D E',540,179,21,'Georgia',golden);
 g.shadowBlur=0;
 write('NO.  1224',68,980,29,'Georgia',golden,200,'left');
 write('雪松站     ——     湖边站',540,981,33,serif,iv,486);
 write('12  /  24',1011,980,29,'Georgia',golden,200,'right');
 for(let j=0;j<=54;j++){g.beginPath();g.arc(j*20,1056,5,0,TAU);g.fillStyle='#f9e9c9';g.fill()}
 g.strokeStyle='#9e724d';g.lineWidth=2;g.strokeRect(26,1081,1028,333);
 write(receiver||'给每一位朋友',73,1149,48,serif,ink,636,'left','bold');
 write(lineText,73,1241,42,kai,ink,682,'left');
 rule(74,1305,932,1,'#af835f');
 write('弧光工作室   ·   今夜纪念票',74,1358,26,serif,'#7d513b',506,'left');
 write(signature?'来自  '+signature:'WINTER NIGHT    ✦    12.24',1005,1358,signature?30:21,signature?kai:'Georgia',rust,406,'right');
 seal();return c
}
function openTicket(){
 modal('一张今夜的车票','<img id="card" alt="雪山列车与湖边车站的祝福车票"><div class="fine">长按或右键图片可保存原图，也可以写上朋友的名字。</div><div class="row"><button id="edit">写祝福</button><a class="primary" id="save" download="下一站平安_纪念车票.png">'+icon('save')+'保存车票</a></div>');
 releaseTicket();
 const print=makeTicket(),img=$('#card'),save=$('#save');
 img.src=print.toDataURL('image/png');save.href=img.src;
 print.toBlob(blob=>{
  if(!blob||!save.isConnected)return;
  ticketUrl=URL.createObjectURL(blob);save.href=ticketUrl
 },'image/png');
 save.onclick=()=>{inside.querySelector('.fine').textContent='如果没有开始下载，长按或右键上方车票即可保存原图。'};
 $('#edit').onclick=editTicket
}
function editTicket(){
 modal('给朋友的车票','<label>送给<input maxlength="12" id="guest" placeholder="给每一位朋友"></label><label>祝福<input id="wish" maxlength="20" placeholder="写一句祝福"></label><label>落款（选填）<input id="sign" maxlength="10" placeholder="你的名字"></label><p class="fine">内容只在本机生成，不会自动发送。</p><div class="row"><button id="newWish">换一句</button><button class="primary" id="done">盖章出票</button></div>');
 $('#guest').value=receiver;$('#wish').value=lineText;$('#sign').value=signature;
 $('#newWish').onclick=()=>{const f=$('#wish');f.value=gift.wishes[(gift.wishes.indexOf(f.value)+1)%gift.wishes.length]};
 $('#done').onclick=()=>{
  receiver=$('#guest').value.trim()||'给每一位朋友';lineText=$('#wish').value.trim()||gift.wishes[0];
  signature=$('#sign').value.trim();openTicket()
 }
}
