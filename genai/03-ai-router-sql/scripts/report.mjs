import { readFile,writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
const path=x=>fileURLToPath(new URL('../'+x,import.meta.url));
const db=new PGlite();
await db.exec(await readFile(path('sql/01_schema.sql'),'utf8'));
const csv=await readFile(path('results/predictions.csv'),'utf8');
const rows=csv.trimEnd().split('\n').slice(1).map(x=>x.split(','));
await db.transaction(async tx=>{
  for(let i=0;i<rows.length;i+=250) {
    const part=rows.slice(i,i+250);
    await tx.query('INSERT INTO predictions VALUES '+part.map((r,j)=>'('+r.map((_,k)=>'$'+(j*7+k+1)).join(',')+')').join(','),part.flat());
  }
});
await db.exec(await readFile(path('sql/02_policy.sql'),'utf8'));
const run=async sql=>(await db.query(sql)).rows;
const [validation]=await run('SELECT * FROM selected_policy');
const [test]=await run('SELECT * FROM test_policy_summary');
const confusion=await run('SELECT * FROM confusion_pairs ORDER BY errors DESC,actual,predicted LIMIT 8');
const curve=await run('SELECT threshold,review_rate,error_catch_rate FROM validation_thresholds ORDER BY threshold');
const data=JSON.parse(await readFile(path('results/source.json'),'utf8'));
const ts=rows.filter(r=>r[1]==='test'),v=rows.filter(r=>r[1]==='validation');
assert.equal(ts.length,data.test_after_dedup);
assert.equal(v.length,data.validation_after_dedup);
assert.equal(rows.length,new Set(rows.map(r=>r[0])).size);
assert.equal(Number(test.n),ts.length);
const calc=(arr,t)=>arr.reduce((s,r)=>{const err=r[2]!==r[3],review=Number(r[6])<t;s.errors+=Number(err);s.reviews+=Number(review);s.caught+=Number(err&&review);return s},{errors:0,reviews:0,caught:0});
const tv=calc(ts,Number(test.threshold)),vv=calc(v,Number(validation.threshold));
assert.equal(Number(test.reviews),tv.reviews);
assert.equal(Number(test.errors_caught),tv.caught);
assert.equal(Number(test.errors_escaped),tv.errors-tv.caught);
assert.equal(Number(validation.errors_caught),vv.caught);
assert.ok(vv.reviews/v.length<=.20);
const ordered=Array.from({length:101},(_,i)=>i/100).map(t=>({t,...calc(v,t)})).filter(x=>x.reviews/v.length<=.20).sort((a,b)=>b.caught-a.caught||a.reviews-b.reviews||a.t-b.t);
assert.equal(Number(validation.threshold),ordered[0].t);
await db.close();
if (process.argv.includes('--test')) {
  console.log('PASS: immutable split sizes, unique IDs, held-out totals, validation-only threshold and tie-breaking, independent JavaScript reconciliation');
} else {
  const numbers=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='string'&&!isNaN(Number(v))?Number(v):v]));
  await writeFile(path('results/metrics.json'),JSON.stringify({validation:numbers(validation),test:numbers(test),confusion,curve:curve.map(numbers)},null,2)+'\n');
  console.log(JSON.stringify({validation,test,confusion},null,2));
}
