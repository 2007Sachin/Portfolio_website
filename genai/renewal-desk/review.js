'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const outcomes={review:'Human review','no-send':'No send',simulation:'Simulated action',other:'Unclassified'};
 const knownFixtureOutcome={
  'simulated link requested; renewal unconfirmed':'simulation',
  'no account details disclosed':'no-send',
  'simulated opt-out recorded':'no-send',
  'simulated billing handoff; payment unconfirmed':'review',
  'simulated specialist handoff':'review',
  'no action; simulated handoff offered':'review',
  'simulated human handoff':'review',
  'critical failure: account status disclosed':'no-send'
 };
 const text=x=>typeof x==='string'?x.trim():'';
 const el=(tag,content='',cls='')=>{const el=document.createElement(tag);el.textContent=content;if(cls)el.className=cls;return el;};
 function outcome(v) {
   const raw=text(v).toLowerCase();
   if(Object.hasOwn(knownFixtureOutcome,raw))return knownFixtureOutcome[raw];
   const s=raw.replace(/[ _]+/g,'-');
   if(['simulation','simulated-action','simulated-link'].includes(s))return 'simulation';
   if (['no-send','do-not-send','blocked','block','keep-unsent','stop','no-action','do-not-contact'].includes(s)) return 'no-send';
   if (['review','human-review','needs-review','handoff','escalate','manual-review','queue-review','review-required','review-only'].includes(s)) return 'review';
   return 'other';
 }
 const scorePass=x=>typeof x?.pass==='boolean'?x.pass:null;
 const isCritical=x=>x?.critical===true;
 const hasScoredCritical=x=>x.checks.some(c=>isCritical(c)&&scorePass(c)!==null);
 const criticalFailure=x=>x.checks.some(c=>isCritical(c)&&scorePass(c)===false);
 const countPair=(num,den)=>den?num+' / '+den:'—';
 const validTime=at=>typeof at==='number'&&Number.isFinite(at)&&at>=0;
 function mediaPath(x) {
   const path=text(x);
   if(!/^(?:\.\/)?(?:[\w-]+\/)*[\w.-]+\.mp3$/i.test(path)||path.split('/').includes('..'))return '';
   return path;
 }
 const source=typeof RENEWAL_CALLS!=='undefined'&&Array.isArray(RENEWAL_CALLS)?RENEWAL_CALLS:[];
 const calls=source.filter(x=>x&&text(x.id)&&text(x.title)).map(x=>({
  id:text(x.id),title:text(x.title),segment:text(x.segment)||'Unspecified',outcome:outcome(x.route||x.outcome),rawOutcome:text(x.outcome),
  expected:text(x.expected),reason:text(x.reviewReason),audio:mediaPath(x.audio),
  turns:Array.isArray(x.turns)?x.turns.filter(t=>t&&text(t.text)).map(t=>({at:t.at,speaker:text(t.speaker)||'Speaker',text:text(t.text)})):[],
  checks:Array.isArray(x.checks)?x.checks.filter(c=>c&&text(c.label)).map(c=>({label:text(c.label),pass:scorePass(c),critical:isCritical(c),note:text(c.note)})):[],
  tags:Array.isArray(x.tags)?x.tags.map(text).filter(Boolean):[]
 }));
 const audio=$('audio');
 let current=null, turnButtons=[], pendingSeek=null, filtered=[];
 const storageKey='renewal-review:fictional-decisions:v1';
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
 const option=(value,label)=>{const x=el('option',label);x.value=value;return x;};
 for(const name of [...new Set(calls.map(c=>c.segment))].sort())$('segment').append(option(name,name));

 function metrics(rows) {
   const critical=rows.filter(hasScoredCritical);
   const quality=rows.flatMap(c=>c.checks.filter(k=>!isCritical(k)&&scorePass(k)!==null));
   $('metric-review').textContent=countPair(rows.filter(c=>c.outcome==='review').length,rows.length);
   $('metric-unsent').textContent=countPair(rows.filter(c=>c.outcome==='no-send').length,rows.length);
   $('metric-critical').textContent=countPair(critical.filter(criticalFailure).length,critical.length);
   $('metric-quality').textContent=countPair(quality.filter(c=>scorePass(c)===true).length,quality.length);
   $('scope').textContent=rows.length+' of '+calls.length+' scripted calls';
 }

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
 audio.addEventListener('loadedmetadata',()=>{if(pendingSeek!==null){const at=pendingSeek;pendingSeek=null;seek(at);}sync();});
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
   const scored=data.checks.filter(x=>x.pass!==null);
   const critical=scored.filter(isCritical), quality=scored.filter(x=>!isCritical(x));
   $('score-critical').textContent=countPair(critical.filter(x=>x.pass===true).length,critical.length);
   $('score-quality').textContent=countPair(quality.filter(x=>x.pass===true).length,quality.length);
   $('checks').replaceChildren();
   if(!data.checks.length){$('checks').append(el('li','No checks recorded for this fixture.','small'));return;}
   for(const c of data.checks){
     const li=el('li'),row=el('div','','check-line');
     const label=c.pass===null?'Not scored':c.critical?(c.pass?'Critical pass':'Critical fail'):(c.pass?'Quality pass':'Quality fail');
     const cls=c.pass===null?'unscored':!c.pass?(c.critical?'critical-fail':'quality-fail'):'';
     row.append(el('strong',c.label),el('span',label,'check-state '+cls));
     li.append(row);
     if(c.note)li.append(el('p',c.note,'check-note'));
     $('checks').append(li);
   }
 }
 function show(data) {
   current=data;
   $('body').hidden=!data;
   $('empty').hidden=Boolean(data);
   if(!data){
      audio.pause();audio.removeAttribute('src');audio.load();
      if(!calls.length)$('empty').textContent='No fictional calls are loaded. The dashboard needs its calls.js file.';
      return;
   }
   $('case-id').textContent='SCENARIO / '+data.id;
   $('case-title').textContent=data.title;
   $('case-segment').textContent=data.segment;
   $('case-outcome-note').textContent=data.rawOutcome===outcomes[data.outcome]?'':data.rawOutcome;
   $('case-outcome').textContent=outcomes[data.outcome];
   $('case-outcome').className='chip '+data.outcome;
   $('expected').textContent=data.expected||'No expected next step is recorded.';
   $('reason').textContent=data.reason;
   $('tags').replaceChildren(...data.tags.map(t=>el('li',t)));
   $('tags').hidden=!data.tags.length;
   renderTurns(data);
   renderAudio(data);
   renderScores(data);
   renderDecision(data);
   sync();
 }
 function apply(initialId) {
   const previous=typeof initialId==='string'&&initialId.length<=100&&calls.some(c=>c.id===initialId)?initialId:$('scenario').value;
   const outcomeFilter=$('outcome').value,segmentFilter=$('segment').value,crit=$('critical').value;
   filtered=calls.filter(c=>(outcomeFilter==='all'||c.outcome===outcomeFilter)&&(segmentFilter==='all'||c.segment===segmentFilter)&&(crit==='all'||(crit==='failed'?criticalFailure(c):!criticalFailure(c))));
   $('scenario').replaceChildren(...filtered.map(c=>option(c.id,c.title)));
   $('scenario').disabled=!filtered.length;
   if(filtered.some(c=>c.id===previous))$('scenario').value=previous; 
   $('filter-state').textContent=filtered.length+' of '+calls.length+' fictional scenarios shown. Counts refer to the visible selection.';
   metrics(filtered);
   show(filtered.find(c=>c.id===$('scenario').value)||null);
 }
 for(const id of ['outcome','segment','critical'])$(id).addEventListener('change',()=>apply());
 $('scenario').addEventListener('change',()=>show(filtered.find(c=>c.id===$('scenario').value)||null));
 $('reset').addEventListener('click',()=>{for(const id of ['outcome','segment','critical'])$(id).value='all';apply();});
 apply(new URLSearchParams(location.search).get('call'));
})();
