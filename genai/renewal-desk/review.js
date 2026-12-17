'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const ids=['renewal-link','payment-ambiguous','privacy-optout'];
 const expectedOutcome={'renewal-link':['Simulated link',''], 'payment-ambiguous':['Human review','review'], 'privacy-optout':['No send','no-send']};
 const routeSource=typeof RENEWAL_ROUTES!=='undefined'&&Array.isArray(RENEWAL_ROUTES)?RENEWAL_ROUTES:[];
 const mediaSeconds=typeof RENEWAL_MEDIA_SECONDS!=='undefined'?RENEWAL_MEDIA_SECONDS:{};
 const routes=new Map(routeSource.filter(x=>x&&ids.includes(x.id)&&Array.isArray(x.trace)).map(x=>[x.id,x]));
 const actions={verify_via_official_channel:'Verify through the official channel',simulate_secure_link:'Record a simulated secure-link request',no_action:'Do not issue another link',share_approved_facts:'Share only the approved sample terms',hold_no_new_link:'Hold: no second payment or link',simulate_human_queue:'Queue a simulated human review',simulate_suppress_reminders:'End reminders in the simulation'};
 const roles={Privacy:'Privacy / consent',Renewal:'Renewal',Billing:'Billing',Human:'Human review'};
 const qualifiers=[['suppressed','Suppression flag on'],['billing_hold','Billing hold on'],['link_issued','Link recorded'],['handoff_queued','Handoff queued']];
 const text=x=>typeof x==='string'?x.trim():'';
 const el=(tag,content='',cls='')=>{const el=document.createElement(tag);el.textContent=content;if(cls)el.className=cls;return el;};
 const scorePass=x=>typeof x?.pass==='boolean'?x.pass:null;
 const isCritical=x=>x?.critical===true;
 const criticalFailure=x=>x.checks.some(c=>isCritical(c)&&scorePass(c)===false);
 const validTime=at=>typeof at==='number'&&Number.isFinite(at)&&at>=0;
 function mediaPath(x) {
   const path=text(x);
   if(!/^(?:\.\/)?(?:[\w-]+\/)*[\w.-]+\.mp3$/i.test(path)||path.split('/').includes('..'))return '';
   return path;
 }
 const source=typeof RENEWAL_CALLS!=='undefined'&&Array.isArray(RENEWAL_CALLS)?RENEWAL_CALLS:[];
 const calls=source.filter(x=>x&&ids.includes(x.id)&&text(x.title)).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)).map(x=>({
  id:text(x.id),title:text(x.title),segment:text(x.segment)||'Unspecified',rawOutcome:text(x.outcome),duration:x.durationSeconds??x.duration??mediaSeconds[x.id],
  expected:text(x.expected),reason:text(x.reviewReason),audio:mediaPath(x.audio),
  turns:Array.isArray(x.turns)?x.turns.filter(t=>t&&text(t.text)).map(t=>({at:t.at,speaker:text(t.speaker)||'Speaker',text:text(t.text)})):[],
  checks:Array.isArray(x.checks)?x.checks.filter(c=>c&&text(c.label)).map(c=>({label:text(c.label),pass:scorePass(c),critical:isCritical(c),note:text(c.note)})):[],
  tags:Array.isArray(x.tags)?x.tags.map(text).filter(Boolean):[]
 }));
 const audio=$('audio');
 let current=null, turnButtons=[], pendingSeek=null;
 const cards=new Map();
 const durations=new Map(calls.filter(c=>validTime(c.duration)&&c.duration>0).map(c=>[c.id,c.duration]));
 const storageKey='renewal-review:hinglish-decisions:v2';
 const decisions=new Map();
 try{
   const stored=JSON.parse(sessionStorage.getItem(storageKey)||'[]');
   if(Array.isArray(stored))for(const item of stored){
     if(item && calls.some(x=>x.id===item.id) && ['pass','correction'].includes(item.decision))
       decisions.set(item.id,{id:item.id,decision:item.decision,note:text(item.note).slice(0,400),savedAt:text(item.savedAt)});
   }
 }catch{}
 const decisionLabels={pass:'Pass review',correction:'Send for correction'};
 function renderDecision(data){
   const existing=decisions.get(data.id);
   const blocker=criticalFailure(data);
   $('decision').querySelector('option[value="pass"]').disabled=blocker;
   $('decision').value=existing && !(blocker&&existing.decision==='pass')?existing.decision:'';
   $('decision-note').value=existing?.note||'';
   $('review-rule').textContent=blocker?'Pass review is blocked while a critical check has failed. Record it for correction.':'Pass review records your QA judgment only. It cannot send or renew anything.';
   $('decision-state').classList.remove('blocked');
   $('decision-state').textContent=existing?'Saved in this browser session: '+decisionLabels[existing.decision]:'';
   $('export-decisions').disabled=!decisions.size;
 }
 $('save-decision').addEventListener('click',()=>{
    if(!current)return;
    const d=$('decision').value;
    const state=$('decision-state');
    if(!decisionLabels[d]||(d==='pass'&&criticalFailure(current))){
      state.classList.add('blocked');
      state.textContent=criticalFailure(current)?'Choose Send for correction. A critical failure cannot pass review.':'Choose a review decision before saving.';
      return;
    }
    const saved={id:current.id,decision:d,note:text($('decision-note').value).slice(0,400),savedAt:new Date().toISOString()};
    decisions.set(current.id,saved);
    try{sessionStorage.setItem(storageKey,JSON.stringify([...decisions.values()]));}catch{}
    renderDecision(current);
 });
 $('export-decisions').addEventListener('click',()=>{
    if(!decisions.size)return;
    const data={scope:'Local demo decisions on fictional scenarios. Nothing was sent.', decisions:[...decisions.values()]};
    const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
    const a=el('a');a.href=u;a.download='renewal-demo-decisions.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
 });
 const timeDisplay=seconds=> {
   const n=Number.isFinite(seconds)?Math.max(0,Math.floor(seconds)):0;
   return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 };
 function sync() {
   if(!current)return;
   const t=audio.currentTime||0;
   $('time').textContent=timeDisplay(t);
   let chosen=-1,latest=-1;
   for(let i=0;i<current.turns.length;i++){
    const at=current.turns[i].at;
    if(validTime(at)&&at<=t+.08&&at>=latest){latest=at;chosen=i;}
   }
   for(let i=0;i<turnButtons.length;i++){
     if(i===chosen&&current.audio&&!audio.error)turnButtons[i].setAttribute('aria-current','true');
     else turnButtons[i].removeAttribute('aria-current');
   }
 }
 function seek(at) {
   if(!current?.audio||audio.error)return;
   if(audio.readyState===0){pendingSeek=at;audio.load();return;}
   try{audio.currentTime=Math.min(at,Number.isFinite(audio.duration)?audio.duration:at);sync();}catch{}
 }
 function lengthText(seconds){return validTime(seconds)&&seconds>0?timeDisplay(Math.round(seconds))+' audio':'Audio';}
 audio.addEventListener('loadedmetadata',()=>{
   if(current&&Number.isFinite(audio.duration)&&audio.duration>0){
      durations.set(current.id,audio.duration);
      $('duration').textContent=lengthText(audio.duration);
      cards.get(current.id)?.querySelector('small')?.replaceChildren(lengthText(audio.duration));
   }
   if(pendingSeek!==null){const at=pendingSeek;pendingSeek=null;seek(at);}
   sync();
 });
 for(const name of ['timeupdate','seeking','seeked','ended','play'])audio.addEventListener(name,sync);
 audio.addEventListener('error',()=>{
   if(!current?.audio)return;
   $('audio-state').textContent='Audio could not be opened. The transcript and scorecard are still available.';
   $('audio-link').hidden=true;
   for(const b of turnButtons){if(b.tagName==='BUTTON')b.disabled=true;}
   sync();
 });
 function renderAudio(data) {
   pendingSeek=null;
   $('duration').textContent=lengthText(durations.get(data.id));
   audio.pause();
   if(data.audio){
      audio.hidden=false;audio.src=data.audio;audio.load();
      $('audio-link').href=data.audio;$('audio-link').hidden=false;
      $('audio-state').textContent=data.turns.some(t=>validTime(t.at))?'Select a timestamped turn to move the player.':'Listen while reading the transcript.';
   }else{
      audio.hidden=true;
      audio.removeAttribute('src');
      audio.load();
      $('audio-link').hidden=true;$('audio-link').removeAttribute('href');
      $('audio-state').textContent='Audio is unavailable for this fixture. Read the transcript below.';
   }
 }
 function renderTurns(data) {
   turnButtons=[];
   $('turns').replaceChildren();
   if(!data.turns.length){$('turns').append(el('li','No transcript is available.','small'));return;}
   for(const t of data.turns){
     const li=el('li'),canSeek=Boolean(data.audio)&&validTime(t.at);
     const item=el(canSeek?'button':'div','','turn-entry');
     const at=validTime(t.at)?timeDisplay(t.at):'—';
     const stamp=el('span',at,'timestamp');
     const body=el('span');
     body.append(el('strong',t.speaker),el('span',t.text,'line'));
     item.append(stamp,body);li.append(item);
     if(canSeek){
       item.type='button';
       item.addEventListener('click',()=>seek(t.at));
       item.setAttribute('aria-label','Seek to '+at+', '+t.speaker+': '+t.text);
     }
     turnButtons.push(item);$('turns').append(li);
   }
 }
 function renderScores(data) {
   const scored=data.checks.filter(c=>c.pass!==null);
   $('check-summary').textContent=scored.length?'('+scored.filter(c=>c.pass===true).length+'/'+scored.length+' passed)':'';
   $('score').open=criticalFailure(data);
   $('checks').replaceChildren();
   if(!data.checks.length){$('checks').append(el('li','No checks recorded for this fixture.','small'));return;}
   for(const c of data.checks){
     const li=el('li'),row=el('div','','check-line');
     const label=c.pass===null?'Not scored':c.critical?(c.pass?'Critical pass':'Critical fail'):(c.pass?'Quality pass':'Quality fail');
     const cls=c.pass===null?'unscored':!c.pass?(c.critical?'critical-fail':'quality-fail'):'';
     row.append(el('strong',c.label),el('span',label,'check-state '+cls));
     li.append(row);if(c.note)li.append(el('p',c.note,'check-note'));$('checks').append(li);
   }
 }
 function renderRoute(data){
   const route=routes.get(data.id);
   const list=$('route-chain');
   list.replaceChildren();
   if(!route){
      const fallback=data.expected.split('→').map(text).filter(k=>Object.hasOwn(roles,k));
      for(const [i,key] of fallback.entries()){
        const li=el('li','','route-'+key);
        li.append(el('span','Checkpoint '+(i+1),'route-turn'),el('strong',roles[key]));
        list.append(li);
      }
      $('route-note').textContent='Expected scenario path only. Verified routing trace is unavailable.';
      return;
   }
   for(const [i,entry] of route.trace.entries()){
     if(!Object.hasOwn(roles,entry.route))continue;
     const li=el('li','','route-'+entry.route);
     li.append(el('span','Checkpoint '+(i+1),'route-turn'),el('strong',roles[entry.route]),el('span',actions[entry.action]||'See the workflow report','route-action'));
     const flags=qualifiers.filter(([key])=>entry.state?.[key]===true).map(([,label])=>label);
     if(flags.length)li.append(el('span',flags.join(' · '),'route-state'));
     list.append(li);
   }
   $('route-note').textContent='Verified in n8n 2.50.14 with seeded states and typed signals. The three checkpoints are a separate replay, not time-aligned to the longer audio.';
 }
 function show(data){
   if(!data)return;
   current=data;
   $('body').hidden=false;
   for(const [id,button] of cards)button.setAttribute('aria-pressed',String(id===data.id));
   $('case-id').textContent='SCENARIO / '+String(ids.indexOf(data.id)+1).padStart(2,'0');
   $('case-title').textContent=data.title;
   $('case-outcome-note').textContent=data.rawOutcome;
   $('case-outcome').textContent=expectedOutcome[data.id][0];
   $('case-outcome').className='chip '+expectedOutcome[data.id][1];
   $('reason').textContent=data.reason;
   $('tags').replaceChildren(...data.tags.filter(t=>!['hinglish','guarded'].includes(t.toLowerCase())).map(t=>el('li',t)));
   $('tags').hidden=!$('tags').children.length;
   renderRoute(data);renderTurns(data);renderAudio(data);renderScores(data);renderDecision(data);sync();
 }
 for(const [i,c] of calls.entries()){
    const button=el('button','','scenario-card');
    button.type='button';button.dataset.call=c.id;
    button.setAttribute('aria-pressed','false');
    button.append(el('strong',String(i+1).padStart(2,'0')+' · '+c.title),el('small',lengthText(durations.get(c.id))));
    button.addEventListener('click',()=>show(c));
    cards.set(c.id,button);
    $('scenarios').append(button);
 }
 const wanted=new URLSearchParams(location.search).get('call');
 $('empty').hidden=Boolean(calls.length);
 show(calls.find(c=>c.id===wanted)||calls[0]);
})();
