// Exercise real dialog handlers and print layout without a browser or a GPU.
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../src/rail/dream.js',import.meta.url),'utf8');
let controls,html;
const noop=()=>{},gradient=()=>({addColorStop:noop}),prints=[];
const ctx=createContext({
 modal(title,markup){
  html=markup;
  controls=Object.fromEntries([...markup.matchAll(/id="(\w+)"/g)].map(m=>['#'+m[1],{}]))
 },
 closePanel(){controls=null},
 $:id=>controls[id],icon:noop,
 tile(w,h){
  const lines=[];
  const g=new Proxy({
   createLinearGradient:gradient,createRadialGradient:gradient,
   fillText:(s,x,y)=>{if(y>980&&y<1260)lines.push(s)}
  },{get:(obj,k)=>obj[k]??noop});
  return {getContext:()=>g,toDataURL:type=>{
   assert.deepEqual([w,h,type],[1080,1440,'image/png']);
   prints.push(lines);return 'data:image/png;base64,'+prints.length
  }}
 }
});
runInContext(source,ctx);
ctx.openDream();
assert.match(html,/maxlength="48"/);
controls['#dreamSkip'].onclick();
assert.equal(controls,null);
ctx.openDream();
controls['#dreamMake'].onclick();
assert.deepEqual(prints.pop(),[]);
controls['#dreamEdit'].onclick();
const note='<湖>🌙'+'我'.repeat(43);
const field=controls['#dreamNote'];
field.value=note;field.oninput();
controls['#dreamMake'].onclick();
assert.equal(controls['#card'].src,controls['#dreamSave'].href);
assert.ok(!html.includes(note));
assert.equal(prints[0].length,3);
assert.equal(prints[0].join(''),note);
controls['#dreamEdit'].onclick();
assert.equal(controls['#dreamNote'].value,note);
controls['#dreamSkip'].onclick();
ctx.openDream();
assert.equal(controls['#dreamNote'].value,'');
console.log('Dream checks passed: skip, blank, 48 units, PNG layout, private edit, reset.');
