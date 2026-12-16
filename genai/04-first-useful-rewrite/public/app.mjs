import {scenarios,makeEvent,assertEvent} from './model.mjs';
import sample from './sample-data.mjs';
const get=id=>document.getElementById(id);
const $=Object.fromEntries([...document.querySelectorAll('[id]')].map(x=>[x.id,x]));
let cfg={ollama:false}, state, rows=[], busy=false, accepted=false, changed=false, firstOutput='';
const user=crypto.randomUUID();
const variant=()=>document.querySelector('input[name="format"]:checked').value;
const selected=()=>scenarios[$.scenario.value];
function choices(){
  const s=selected(), live=$.modelOpt.checked&&cfg.ollama;
  $.guidance.hidden=variant()!=='guided';
  $.brief.value=s.input;$.audience.value=s.audience;$.goal.value=s.goal;$.constraint.value=s.constraint;
  for(const field of [$.brief,$.audience,$.goal,$.constraint]) field.readOnly=!live;
  $.engineBadge.textContent=live?'Local Ollama':'Fixture mode';
  $.modeNote.textContent=live?'The brief goes only to your configured Ollama service on this computer. Avoid confidential inputs.':'This offline demo uses fixed sample drafts. Source fields are read-only; you can always edit the resulting draft.';
}
function renderLog(){
  $.events.replaceChildren();
  if(!rows.length){const li=document.createElement('li');li.className='muted';li.textContent='No events in this session yet.';$.events.append(li);}
  for(const e of rows){const li=document.createElement('li');li.textContent=e.event+' · '+e.properties.variant+' · '+e.properties.elapsed_seconds.toFixed(1)+'s · '+e.properties.traffic_type;$.events.append(li);}
  $.export.disabled=!rows.length;
}
function track(event){state.seq++;rows.push(assertEvent(makeEvent(event,state)));renderLog();}
function lock(value){
  $.scenario.disabled=value;$.variants.disabled=value;$.modelOpt.disabled=value;
  if(value)for(const field of [$.brief,$.audience,$.goal,$.constraint])field.readOnly=true;
}
function ui(){
  const hasDraft=!!firstOutput;
  $.generate.disabled=busy||accepted||hasDraft;
  $.reset.disabled=busy;
  $.draft.readOnly=accepted||busy;
  $.regen.disabled=busy||accepted;
  $.accept.disabled=busy||accepted||!$.draft.value.trim();
  $.empty.hidden=hasDraft;
  $.review.hidden=!hasDraft;
  $.statusChip.textContent=accepted?'Accepted':busy?'Generating…':hasDraft?'Ready to review':state?'Awaiting retry':'Awaiting a brief';
}
function reset(){
  state=null;rows=[];busy=false;accepted=false;changed=false;firstOutput='';$.draft.value='';$.stateMessage.textContent='';lock(false);choices();renderLog();ui();
}
async function generate(){
  if(busy||accepted)return;
  const brief=$.brief.value.trim();
  if(!brief)return;
  if(!state){
    state={id:crypto.randomUUID(),user,seq:0,variant:variant(),scenario:$.scenario.value,traffic_type:'qa_manual',engine:$.modelOpt.checked&&cfg.ollama?'ollama':'fixture',start:Date.now(),attempt:0};
    track('brief_submitted');lock(true);
  }
  if(state.attempt>=50){$.stateMessage.textContent='Reset to start a new session.';return;}
  state.attempt++;busy=true;$.stateMessage.textContent='';ui();
  try{
    const s=scenarios[state.scenario];
    let draft;
    if(state.engine==='ollama'){
      const response=await fetch('/api/rewrite',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:state.scenario,variant:state.variant,brief,guidance:[$.audience.value,$.goal.value,$.constraint.value],attempt:state.attempt})});
      const body=await response.json();
      if(!response.ok||body.engine!=='ollama'||!body.draft)throw Error('Generation unavailable.');
      draft=body.draft;
    } else draft=s[state.variant][(state.attempt-1)%s[state.variant].length];
    track(firstOutput?'draft_regenerated':'draft_generated');firstOutput=draft;$.draft.value=draft;
    $.stateMessage.textContent='The draft stays here until you reset or close the page.';
  }catch{track('generation_failed');$.stateMessage.textContent='The local model didn’t return a draft. Try again, or reset and run in fixture mode.';}
  finally{busy=false;ui();}
}
$.briefForm.addEventListener('submit',e=>{e.preventDefault();generate();});
$.regen.addEventListener('click',generate);
$.reset.addEventListener('click',reset);
$.scenario.addEventListener('change',choices);
$.variants.addEventListener('change',choices);
$.modelOpt.addEventListener('change',choices);
$.draft.addEventListener('input',()=>{if(!accepted&&!busy&&!changed&&$.draft.value.trim()&&$.draft.value!==firstOutput){changed=true;track('draft_edited');}ui();});
$.accept.addEventListener('click',()=>{
  if(accepted||busy||!firstOutput||!$.draft.value.trim())return;
  accepted=true;track('draft_accepted');ui();$.stateMessage.textContent='Draft accepted for this session. Nothing has been sent or published.';
});
$.export.addEventListener('click',()=>{
  const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(rows.map(assertEvent),null,2)+'\n'],{type:'application/json'}));a.href=url;a.download='qa-events.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function tabs(showReport){
  $.workspace.hidden=showReport;$.measurement.hidden=!showReport;
  $.workspaceTab.setAttribute('aria-pressed',String(!showReport));$.measurementTab.setAttribute('aria-pressed',String(showReport));
}
$.workspaceTab.addEventListener('click',()=>tabs(false));$.measurementTab.addEventListener('click',()=>tabs(true));
const funnelMetrics=[['Brief submitted','Denominator', (s)=>s.counts[0]],['Draft generated','First response',s=>s.counts[1]],['Draft accepted','Within 20 minutes',s=>s.counts[3]]];
for(const [title,sub,fn] of funnelMetrics){
  const metric=document.createElement('div');metric.className='metric';
  const label=document.createElement('strong');label.textContent=title;
  const detail=document.createElement('small');detail.textContent=sub;label.append(detail);metric.append(label);
  const plot=document.createElement('div');plot.className='plot';
  for(const s of [...sample].reverse()){
    const row=document.createElement('div');row.className='track';
    const percentage=Math.round(fn(s)/s.counts[0]*100);
    const bar=document.createElement('div');bar.className='bar '+s.variant;bar.style.setProperty('--pct',percentage+'%');bar.setAttribute('aria-hidden','true');
    const val=document.createElement('span');val.className='value';val.textContent=fn(s)+' · '+percentage+'%';
    row.setAttribute('aria-label',s.variant+': '+val.textContent);row.append(bar,val);plot.append(row);
  }
  metric.append(plot);$.report.append(metric);
}
const median=document.createElement('p');median.className='hint';median.textContent='Among accepted sessions: median '+sample[1].median_seconds+'s guided vs '+sample[0].median_seconds+'s blank (synthetic fixture).';$.report.append(median);
reset();
fetch('/api/config').then(r=>r.json()).then(value=>{cfg=value;$.modeSelect.hidden=!value.ollama;}).catch(()=>{});
