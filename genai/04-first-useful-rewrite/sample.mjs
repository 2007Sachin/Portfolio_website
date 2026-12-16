import {writeFile} from 'node:fs/promises';
import {makeEvent,summaries} from './public/model.mjs';
function uuid(n){return '00000000-0000-4000-8000-'+String(n).padStart(12,'0');}
const base=Date.parse('2026-11-10T10:00:00Z');
const rows=[];
for(let i=0;i<48;i++){
  const variant=i%2?'guided':'plain', n=Math.floor(i/2), start=base+i*1800_000;
  const state={id:uuid(i+100),user:uuid(i+500),seq:0,variant,scenario:['launch','delayed','notice'][n%3],traffic_type:'synthetic_fixture',engine:'fixture',start,attempt:0};
  const add=(name,seconds)=>{state.seq++;rows.push(makeEvent(name,state,start+seconds*1000));};
  add('brief_submitted',0);
  if(n>=22) continue;
  state.attempt++; add('draft_generated',4);
  if(n%5===0){state.attempt++;add('draft_regenerated',21);}
  const didEdit=n%3!==0;
  if(didEdit) add('draft_edited',30+n);
  if(n<(variant==='guided'?17:12))add('draft_accepted', (variant==='guided'?41:64)+n*4);
}
await writeFile(new URL('./data/synthetic-events.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
const prior=JSON.stringify(summaries(rows));
await writeFile(new URL('./public/sample-data.mjs',import.meta.url),'export default '+prior+';\n');
console.log(prior);
