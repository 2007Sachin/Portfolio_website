import {readFile} from 'node:fs/promises';
import {assertEvent,summaries} from './public/model.mjs';
const file = process.argv[2] || 'data/synthetic-events.json';
const rows=JSON.parse(await readFile(file,'utf8'));
if(!Array.isArray(rows)||rows.length===0||rows.length>5000)throw Error('Expected 1–5000 events');
rows.forEach(assertEvent);
const labels=[...new Set(rows.map(e=>e.properties.traffic_type))];
if(labels.length!==1)throw Error('Use separate batches per traffic type');
console.log(JSON.stringify({input_count:rows.length,traffic_type:labels[0],metrics:summaries(rows)},null,2));
if(!process.argv.includes('--send')){
  console.log('Dry run only. No network requests were made.');
  process.exit(0);
}
const {MIXPANEL_REGION='US',MIXPANEL_PROJECT_ID:pid,MIXPANEL_SERVICE_USER:u,MIXPANEL_SERVICE_PASSWORD:p,MIXPANEL_ALLOW_DEMO_IMPORT:a}=process.env;
if(a!=='yes'||!/^\d+$/.test(pid||'')||!u||!p||!['qa_manual','synthetic_fixture'].includes(labels[0]))throw Error('Needs explicit demo import opt-in and a service account for a dedicated test project.');
const hosts={US:'api.mixpanel.com',EU:'api-eu.mixpanel.com',IN:'api-in.mixpanel.com'};
if(!Object.hasOwn(hosts,MIXPANEL_REGION))throw Error('Unknown project region');
const url='https://'+hosts[MIXPANEL_REGION]+'/import?strict=1&project_id='+pid;
for(let i=0;i<rows.length;i+=200){
  const batch=rows.slice(i,i+200);
  const resp=await fetch(url,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(u+':'+p).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify(batch),redirect:'error',signal:AbortSignal.timeout(25000)});
  const body=await resp.json().catch(()=>null);
  if(!resp.ok||body?.num_records_imported!==batch.length)throw Error('Batch '+((i/200)+1)+' returned '+resp.status+' (possible partial import); check workspace events before retrying.');
  console.log('Mixpanel confirmed '+body.num_records_imported+' records in batch '+((i/200)+1)+'.');
}
