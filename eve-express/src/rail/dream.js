// The draft and PNG only live in this dialog. Neither touches the gift ticket.
function openDream(){
 function compose(draft=''){
  modal('把这一刻留成梦迹',
   '<label for="dreamNote">醒来前，你还记得什么？</label>'+
   '<textarea id="dreamNote" rows="3" maxlength="48" autocomplete="off" spellcheck="false" placeholder="一个画面、一句话，或者一片空白。" aria-describedby="dreamPrivacy"></textarea>'+
   '<div id="dreamPrivacy" class="fine">只在本机成图，关闭后不留草稿。<span id="dreamCount"></span></div>'+
   '<div class="row"><button id="dreamSkip">跳过</button><button class="primary" id="dreamMake"></button></div>');
  const field=$('#dreamNote'),make=$('#dreamMake');
  field.value=draft;
  field.oninput=()=>{
   $('#dreamCount').textContent=' '+field.value.length+' / 48';
   make.textContent=field.value.trim()?'生成梦迹':'留一页空白'
  };
  field.oninput();
  $('#dreamSkip').onclick=closePanel;
  make.onclick=()=>preview(field.value)
 }
 function preview(draft){
  const png=makeDream(draft).toDataURL('image/png');
  modal('弧光湖 · 梦迹',
   '<img id="card" alt="雪山环抱的湖中，落着一颗金色的星。">'+
   '<div class="fine">长按或右键图片，也可以保存原图。</div>'+
   '<div class="row"><button id="dreamEdit">改写</button><a id="dreamSave" class="primary" download="弧光湖_梦迹.png">'+icon('save')+'保存梦迹</a></div>');
  $('#card').src=png;$('#dreamSave').href=png;
  $('#dreamEdit').onclick=()=>compose(draft)
 }
 compose()
}

// Same sky on every revision. Reflect actual scanlines of the sky and shore.
function makeDream(draft){
 const c=tile(1080,1440),g=c.getContext('2d');
 let seed=1224;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const wash=(y,h,stops)=>{
  const grad=g.createLinearGradient(0,y,0,y+h);
  for(const [p,col] of stops)grad.addColorStop(p,col);
  g.fillStyle=grad;g.fillRect(0,y,1080,h)
 };
 const glow=(x,y,r,col)=>{
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 };
 const fill=(points,col)=>{
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.closePath();g.fillStyle=col;g.fill()
 };
 wash(0,1440,[[0,'#080f2b'],[.2,'#213466'],[.37,'#8669aa'],[.46,'#ffcea9'],[.48,'#5482a3'],[.72,'#0e2042'],[1,'#0a132a']]);
 glow(300,366,390,'#218cc28f');
 for(let i=0;i<840;i++){
  const x=rand()*1080,y=rand()*605,r=.45+rand()**6*2.1;
  g.fillStyle=i%5?'#d5f9ff9e':'#ffdaa8bf';g.fillRect(x,y,r,r);
  if(r>2.3)glow(x,y,r*5,'#c1eaff70')
 }
 // Thin luminous curtains, folded back on themselves along the lower edge.
 g.globalCompositeOperation='lighter';
 for(let layer=0;layer<2;layer++){
  for(let i=-180;i<=1220;i++){
   const t=i/1080,bend=t*8+layer*1.2;
   const x=i+42*Math.sin(bend*2.1),y=355+95*Math.sin(bend)+t*63+13*Math.sin(bend*3.6)+layer*50;
   const height=160+175*(.5+.5*Math.sin(t*16))+rand()*80;
   const grad=g.createLinearGradient(0,y-height,0,y+35);
   const tint=layer?'#9948da':'#30f3bc';
   grad.addColorStop(0,tint+'00');grad.addColorStop(.72,tint+'74');
   grad.addColorStop(.88,tint+'c0');grad.addColorStop(1,tint+'00');
   g.strokeStyle=grad;g.globalAlpha=(.21+.35*rand())*(layer?.66:1);
   g.lineWidth=1.7;g.beginPath();g.moveTo(x,y+35);g.lineTo(x+(x-540)*.19,y-height);g.stroke()
  }
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 glow(564,614,200,'#ffdb9d88');
 for(const [x,y,r] of [[38,479,262],[305,526,177],[462,559,148],[595,586,133],[693,546,171],[881,442,264],[1070,527,185],[107,509,205]]){
  const ridge=[x-r,672];
  for(let i=0;i<=60;i++){
   const t=(i-30)/30;
   ridge.push(x+t*r,y+Math.abs(t)*(672-y)+6*Math.sin(i*.67)+rand()*8)
  }
  fill(ridge,'#465382');
  fill([x,y,x+11,y+24,x+54,y+54,x+44,y+49,x+23,y+44,x+7,y+25,x-10,y+48,x-23,y+39,x-62,y+76,x-48,y+53,x-92,y+81,x-28,y+22],'#dfd7ea');
  fill([x,y+13,x-44,y+74,x-24,y+61,x-r*.67,662,x-87,665,x-4,y+44,x+5,y+55],'#9298c0');
  fill([x+7,y+28,x+48,y+68,x+51,y+61,x+r*.68,670,x+45,664,x+14,y+80],'#2c406e')
 }
 const shore=673;
 for(let x=0;x<=1080;x+=2){
  const edge=Math.abs(x-555)/555,y=659-68*edge**2-9*Math.sin(x/68);
  g.fillStyle='#162645';g.fillRect(x,y,2,shore-y);
  const h=rand()*(16+edge**4*125)+6;
  for(let k=0;k<3;k++){
   const a=h*(.051+.038*k),b=y-h+k*h*.24;
   fill([x,b,x-a,b+h*.54,x+a,b+h*.54],'#162645')
  }
 }
 for(let i=0;i<36;i++){
  const x=624+rand()*215,y=655+rand()*8;
  glow(x,y,15,'#ffc57283');g.fillStyle='#ffe2a6';g.fillRect(x,y,2+rand()*4,3)
 }
 // A gold arc with a single star just above the lake.
 const starX=539,starY=505;
 const arc=g.createLinearGradient(300,0,starX,0);
 arc.addColorStop(0,'#ffdf9a00');arc.addColorStop(1,'#fff2bd');
 g.beginPath();g.moveTo(300,545);g.quadraticCurveTo(398,471,starX,starY);
 g.lineWidth=2;g.strokeStyle=arc;g.stroke();
 glow(starX,starY,80,'#ffca7699');glow(starX,starY,27,'#fff1ac');
 g.save();g.translate(starX,starY);
 fill([0,-35,5,-5,24,0,5,5,0,35,-5,5,-24,0,-5,-5],'#fffbe2');g.restore();
 const reflection=tile(1080,shore);
 reflection.getContext('2d').drawImage(c,0,0);
 for(let j=0;j<395;j++){
  const dx=(rand()-.5)*(4+j*.105)+3*Math.sin(j*.23);
  g.globalAlpha=.82-j*.0016;
  g.drawImage(reflection,34,shore-1-Math.floor(j*1.34),1012,1,-34+dx,shore+j,1148,1)
 }
 g.globalAlpha=1;
 for(let i=0;i<1700;i++){
  const y=rand()**1.4*410,x=rand()*1080;
  g.fillStyle=Math.abs(x-539)<rand()*(y*.36+5)?'#ffe0a19e':i%2?'#9bc9f444':'#1c284977';
  g.fillRect(x,shore+y,rand()*(7+y*.1),1+y*.003)
 }
 wash(shore,472,[[0,'#0f224517'],[.36,'#17274e67'],[.7,'#101e41ed'],[1,'#0e1e3f']]);
 wash(1144,296,[[0,'#0e1e3f'],[1,'#0a132a']]);
 const song='"Songti SC","STZhongsong","SimSun",serif',kai='"Kaiti SC","KaiTi","STKaiti",'+song;
 const write=(s,x,y,size,font,color,align='center')=>{
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
  g.font=size+'px '+font;g.fillText(s,x,y,888)
 };
 write('弧光湖   /   梦迹',78,97,29,song,'#ffeac3','left');
 write('12  .  24',1002,97,31,'Georgia,serif','#ffeac3','right');
 const note=Array.from(draft.trim().replace(/\s+/g,' '));
 const rows=Math.ceil(note.length/16),n=rows?Math.ceil(note.length/rows):0;
 write('梦 迹',540,957,45,song,'#ffdfab');
 for(let i=0;i<rows;i++){
  write(note.slice(i*n,(i+1)*n).join(''),540,1110+(i-(rows-1)/2)*76,rows>1?49:55,kai,'#fff5dc')
 }
 g.fillStyle='#f8d69e6e';g.fillRect(78,1286,924,1);
 write('醒来时，湖里还留着一弧光。',78,1347,30,kai,'#cee1ec','left');
 write('弧光工作室',1002,1347,29,song,'#ffdfab','right');
 return c
}
