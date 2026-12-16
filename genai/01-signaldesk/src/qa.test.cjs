const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const snap=require('../data/pinned-issues.json');
const {buildBrief}=require('./brief-core.cjs');
const workflow=require('../SignalDesk.n8n.json');
const optional=require('../SignalDesk-optional-Ollama.n8n.json');
const envelope=buildBrief(snap);
const groupedWith=(a,b)=>envelope.themes.some(t=>t.reports.some(r=>r.number===a)&&t.reports.some(r=>r.number===b));
const labelled=[
 [34807,34814,1,'Same no-error hang across English/Spanish titles'],[34807,34815,1,'Same Sheets hang symptom'],[34814,34815,1,'Identical Sheets hang title'],
 [46989,47634,1,'Date parsing server-zone symptom'],[11426,29899,1,'Same colour controls theme; distinct symptoms likely'],[18226,18265,1,'Same edit blocker theme'],
 [18226,18855,0,'Editor closure versus rendered checkboxes'],[18265,11426,0,'Edit blocker versus colour picker'],
 [29899,18855,0,'Colour picker versus Markdown rendering'],[34814,32869,0,'Hang versus explicit quota error'],[34815,25580,0,'Hang versus writing columns'],
 [34815,20372,0,'Hang versus wrong destination sheet'],[46989,47759,0,'Parsing versus data table storage'],
 [47634,42088,0,'Parsing via wrong zone versus range boundary calculation'],
 [18226,34814,0,'Editor versus Sheets'],[34814,46989,0,'Sheets versus Date & Time']
];
test('curated QA pairs agree with thematic evidence checks',()=>{
 for(const [a,b,gold,reason] of labelled) assert.equal(Number(groupedWith(a,b)),gold,reason);
});
test('unique issue ID counts, no unattested links, all eligible reports accounted for',()=>{
 assert.equal(envelope.counts.eligible,16); assert.equal(envelope.counts.themes,4);
 assert.equal(envelope.counts.grouped,9); assert.equal(envelope.counts.unclustered,7);
 const all=[...envelope.themes.flatMap(t=>t.reports),...envelope.singletons];
 assert.equal(new Set(all.map(x=>x.number)).size,16);
 assert.deepEqual(all.map(x=>x.number).sort(),snap.issues.map(x=>x.number).sort());
 assert.ok(all.every(x=>x.source==='https://github.com/n8n-io/n8n/issues/'+x.number));
});
test('repeated input, wrong source, private-looking title and security category are ignored',()=>{
 const ev=buildBrief({...snap,issues:[...snap.issues,snap.issues[0],
  {number:900,title:'Synthetic fixture',source:'https://example.invalid/900',date:'2026-01-01',kind:'issue'},
  {number:901,title:'Contact nobody@example.test',source:'https://github.com/n8n-io/n8n/issues/901',date:'2026-01-01',kind:'issue'},
  {number:902,title:'Security vulnerability in a mock node',source:'https://github.com/n8n-io/n8n/issues/902',date:'2026-01-01',kind:'issue'}]});
 assert.deepEqual(ev.counts.excluded,{invalid:1,sensitive:2,repeatedRow:1});
 assert.deepEqual(ev.themes,envelope.themes);
 assert.deepEqual(ev.singletons,envelope.singletons);
});
test('default n8n graph emits the same report through its real runtime code-node bodies',()=>{
 assert.equal(workflow.active,false); assert.ok(workflow.nodes.every(n=>!n.credentials));
 let output=[];
 for(const name of ['Load pinned issue sample','Build evidence-backed brief','Human review queue']) {
  const node=workflow.nodes.find(n=>n.name===name);
  output=vm.runInNewContext('(function(){'+node.parameters.jsCode+'})()',{$input:{first:()=>output[0],all:()=>output}});
 }
 assert.deepEqual(JSON.parse(JSON.stringify(output[0].json)),envelope);
});
test('optional annotation does not change evidence or counts; falls back on failure',()=>{
 const node=optional.nodes.find(n=>n.name==='Keep annotation separate from evidence');
 const annotate=response=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+node.parameters.jsCode+'})()',{$:()=>({first:()=>({json:envelope})}),$input:{first:()=>({json:response})}})[0].json));
 const result=annotate({response:'Check whether multiple versions exhibit the same symptom.'});
 assert.deepEqual(result.themes,envelope.themes); assert.deepEqual(result.counts,envelope.counts);
 assert.match(result.annotation.mode,/unverified/);
 assert.equal(annotate({error:'Offline'}).annotation.text,null);
 assert.equal(annotate({response:'<script>blocked</script>'}).annotation.text,null);
 assert.equal(annotate({response:'"Google Sheets operations hang without an error"'}).annotation.text,null);
});
test('rejects wrong repository and keeps one-off findings unclustered',()=>{
 assert.throws(()=>buildBrief({...snap,repo:'other/project'}));
 const one=buildBrief({...snap,issues:[snap.issues[0]]});
 assert.equal(one.counts.unclustered,1); assert.equal(one.counts.themes,0);
});
test('weekly intake strips unrelated fields and stops if source coverage is incomplete',()=>{
 const live=require('../SignalDesk-weekly-read-only.n8n.json');
 assert.equal(live.active,false);
 assert.equal(live.settings.saveDataSuccessExecution,'none');
 assert.equal(live.settings.saveManualExecutions,false);
 const node=live.nodes.find(n=>n.name==='Keep issue metadata only');
 const sample={total_count:1,incomplete_results:false,items:[{number:99999,title:'Minimal fixture',html_url:'https://github.com/n8n-io/n8n/issues/99999',created_at:'2026-12-16T12:00:00Z',user:{login:'test-fixture'},body:'test-fixture-body'}]};
 const hydrate=raw=>JSON.parse(JSON.stringify(vm.runInNewContext('(function(){'+node.parameters.jsCode+'})()',{$input:{first:()=>({json:raw})}})[0].json));
 assert.deepEqual(Object.keys(hydrate(sample).issues[0]).sort(),['date','kind','number','source','title']);
 assert.throws(()=>hydrate({...sample,total_count:2}),/truncated or incomplete/);
 assert.throws(()=>hydrate({...sample,incomplete_results:true}),/truncated or incomplete/);
});
