globalThis.fallback=function fallback(error){
 console.error(error);
 document.body.innerHTML=`<main class="fallback">
 <div class="fallbackBrand">12 . 24 <span>弧光工作室</span></div>
 <h1>下一站，平安</h1><p>把一颗星，轻轻放进今晚的湖里。</p>
 <canvas id="fallbackScene" width="720" height="850" aria-label="雪山旁的树、列车与湖面"></canvas>
 <p>点亮一颗星，让它陪你走过今晚。</p>
 <button id="fallbackOpen">写一段湖边的梦</button>
 <section id="fallbackWrite" hidden><h2>把这一刻留成梦迹</h2><label for="fallbackNote">醒来前，你还记得什么？</label><textarea id="fallbackNote" maxlength="48" placeholder="一个画面、一句话，或者一片空白。"></textarea><p>只在本机生成。关闭后草稿不保留。</p><button id="fallbackSkip">留一页空白</button><button id="fallbackSave">生成梦迹</button></section>
 <section id="fallbackResult" hidden><img id="fallbackCard" alt="雪夜弧光湖的梦迹卡"><a id="fallbackDownload" download="弧光湖_梦迹.png">保存梦迹</a><button id="fallbackAgain">再写一页</button></section>
 </main><style>
 *{box-sizing:border-box}body{margin:0;background:#0b1430;color:#fff0d4;font-family:'Microsoft YaHei',serif}.fallback{min-height:100vh;min-height:100svh;width:min(720px,100%);margin:auto;padding:26px;text-align:center;display:flex;flex-direction:column;align-items:center}.fallbackBrand{width:100%;display:flex;justify-content:space-between;color:#e5c991;letter-spacing:.12em;font-size:12px}.fallback h1{font:46px 'STKaiti','KaiTi',serif;letter-spacing:.15em;margin:31px 0 3px}.fallback>p{font:16px 'STKaiti','KaiTi',serif;color:#d8dfef}#fallbackScene{width:100%;height:min(67svh,580px);object-fit:cover;border-radius:17px;box-shadow:0 16px 56px #0009}.fallback button,.fallback a{min-height:45px;padding:0 20px;margin:8px;border:1px solid #fff0ca;border-radius:8px;background:#f4d59c;color:#302033;font:inherit;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}.fallback section{position:fixed;z-index:4;left:50%;top:50%;transform:translate(-50%,-50%);width:min(430px,93vw);max-height:92svh;overflow:auto;padding:24px;border:1px solid #e3c58d;border-radius:17px;background:#172341;box-shadow:0 20px 100px #000c;text-align:left}.fallback h2{font:24px 'STKaiti','KaiTi',serif}.fallback label,.fallback textarea{display:block;width:100%;margin:16px 0}.fallback textarea{min-height:115px;padding:12px;background:#0a132a;color:#fff0d4;border:1px solid #b99464;border-radius:8px;font:16px 'Microsoft YaHei',sans-serif}.fallback img{max-height:66svh;max-width:100%;display:block;margin:0 auto}.fallback :focus-visible{outline:3px solid #60e8db;outline-offset:3px}
 </style>`;
 const art=document.querySelector('#fallbackScene'),g=art.getContext('2d'),w=art.width,h=art.height;
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0d193b');sky.addColorStop(.5,'#6a5984');sky.addColorStop(.68,'#334869');sky.addColorStop(1,'#09152d');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){g.fillStyle=i%4?'#d6e8ffba':'#ffe6b4';g.fillRect((i*239)%w,(i*89)%510,i%5+1,i%4+1)}
 const mountain=(x,y,peak,py,end,ey,color)=>{g.beginPath();g.moveTo(x,y);g.lineTo(peak,py);g.lineTo(end,ey);g.lineTo(end,h);g.lineTo(x,h);g.closePath();g.fillStyle=color;g.fill()};
 mountain(0,397,145,245,270,388,'#7585aa');mountain(132,415,395,234,546,417,'#536889');mountain(440,394,591,244,720,387,'#405677');
 g.fillStyle='#213a5c';g.fillRect(0,431,w,h-431);const water=g.createLinearGradient(0,490,0,h);water.addColorStop(0,'#315a70');water.addColorStop(1,'#10213d');g.fillStyle=water;g.fillRect(0,510,w,340);
 for(let i=0;i<80;i++){g.fillStyle=i%4?'#8bcddba8':'#ffe0a0';g.fillRect(54+(i*83)%610,535+i*i*.045,12+i%6*8,2)}
 function tree(x,y,k){g.fillStyle='#704323';g.fillRect(x-5*k,y-12*k,10*k,26*k);for(let n=0;n<8;n++){g.beginPath();g.moveTo(x,y-54*k-n*32*k);g.lineTo(x-(21+n*11)*k,y-n*32*k);g.lineTo(x+(21+n*11)*k,y-n*32*k);g.closePath();g.fillStyle=n%2?'#087362':'#07534b';g.fill()}g.fillStyle='#ffdfa0';g.beginPath();g.arc(x,y-283*k,7*k,0,6.3);g.fill()}
 tree(359,641,1.75);tree(95,473,.69);tree(622,476,.68);
 g.strokeStyle='#e3bb79';g.lineWidth=4;g.beginPath();g.ellipse(360,754,284,45,0,0,6.29);g.stroke();g.fillStyle='#b91d2c';g.fillRect(156,709,390,52);g.fillStyle='#ffebc2';for(let x=168;x<537;x+=74){g.fillRect(x,722,39,18)}
 const form=document.querySelector('#fallbackWrite'),result=document.querySelector('#fallbackResult'),field=document.querySelector('#fallbackNote');
 document.querySelector('#fallbackOpen').onclick=()=>{form.hidden=false;field.focus()};
 document.querySelector('#fallbackSkip').onclick=()=>{form.hidden=true;field.value=''};
 document.querySelector('#fallbackSave').onclick=()=>{
  const page=document.createElement('canvas');page.width=900;page.height=1200;const c=page.getContext('2d');
  const bg=c.createLinearGradient(0,0,0,1200);bg.addColorStop(0,'#111b40');bg.addColorStop(.55,'#34436a');bg.addColorStop(1,'#0d1831');c.fillStyle=bg;c.fillRect(0,0,900,1200);
  c.drawImage(art,80,125,740,840);c.textAlign='center';c.fillStyle='#fff0d4';c.font='40px STKaiti, KaiTi, serif';c.fillText('弧光湖 · 梦迹',450,80);c.font='35px STKaiti, KaiTi, serif';c.fillText(field.value.trim().replace(/\s+/g,' ')||'愿今夜有星光为你留一盏灯',450,1050,820);c.font='25px Microsoft YaHei,sans-serif';c.fillStyle='#e1cb9f';c.fillText('醒来时，湖里还留着一弧光。 · 弧光工作室',450,1125,840);
  const url=page.toDataURL('image/png');document.querySelector('#fallbackCard').src=url;document.querySelector('#fallbackDownload').href=url;form.hidden=true;result.hidden=false
 };
 document.querySelector('#fallbackAgain').onclick=()=>{result.hidden=true;form.hidden=false;field.value='';field.focus()}
}
