// Run with node tests/swipe.mjs. Test the real pointer callbacks and camera vectors.
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three/build/three.core.js';

const code=readFileSync(new URL('../src/rail/controls.js',import.meta.url),'utf8');
const cv={setPointerCapture(){}}, noop=()=>{};
const ctx=createContext({
 cv, document:{body:{},querySelectorAll:()=>[]}, $:()=>({addEventListener:noop}),
 openTicket:noop,addEventListener:noop,V:(...args)=>new Vector3(...args),
 sin:Math.sin,cos:Math.cos,max:Math.max,min:Math.min,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),
 R:4.12,mileage:0
});
runInContext(code,ctx);
function forward(){
 const [eye,look]=ctx.cameraPose();
 return look.sub(eye).normalize();
}
const failures=[];
for(const [W,H] of [[390,844],[844,390],[1280,720]]){
 Object.assign(ctx,{W,H});
 for(const [view,side] of [['tree',0],['walk',0],['ride',0],['ride',1]]){
  for(const dx of [-65,65]){
   ctx.mileage=dx>0?12.7:1.5;
   runInContext("view='"+view+"'; rideSide="+side+"; orbit=turn=traveler.yaw=0",ctx);
   const event={pointerId:1,clientX:W/2,clientY:H/2};
   const before=forward();
   cv.onpointerdown(event);
   cv.onpointermove({...event,clientX:event.clientX+dx});
   cv.onpointerup({...event,clientX:event.clientX+dx});
   const after=forward();
   // Project the new gaze onto the previous camera's right axis.
   const lateral=after.dot(new Vector3(-before.z,0,before.x));
   if(lateral*dx<=0)failures.push({W,H,view,side,dx,lateral});
   assert.ok(Math.abs(before.y-after.y)<1e-6);
  }
 }
}
console.table(failures);
assert.equal(failures.length,0,'Swiping left should turn the camera left, and vice versa.');
console.log('24 horizontal swipe checks passed');
