export const steps = ['brief_submitted','draft_generated','draft_edited','draft_accepted'];
export const events = [...steps,'draft_regenerated','generation_failed'];
export const scenarios = {
  launch: {title:'Launch update', input:'Tell beta testers that saved drafts are available today. They can return to an unfinished draft from their dashboard. Ask them to report a missing draft. Do not imply older drafts were migrated.', audience:'Beta testers', goal:'Announce saved drafts and ask for issue reports', constraint:'Do not promise draft migration', plain:['Saved drafts are now available in the beta. You can resume an unfinished draft from your dashboard. If a draft you expected to see is missing, send us a note so we can investigate.','Now in beta: start a draft, leave it unfinished, and return to it from your dashboard. Let us know if you can’t find a draft you expected to see.'],guided:['New in the beta: pick up where you left off.\n\nOpen your dashboard to return to an unfinished draft. If a draft you expected to see is missing, reply and tell us what happened so we can look into it.','You can now return to unfinished drafts from your dashboard. If a draft you expected to see is missing, reply with what you were working on so we can investigate.']},
  delayed: {title:'Delivery update',input:'Tell a customer their delivery is delayed. There is no confirmed arrival date. Offer to send the next update as soon as a new date is confirmed. Do not offer a refund or make a guarantee.',audience:'A waiting customer',goal:'Explain the delay and set expectations',constraint:'No promised date, refund or guarantee',plain:['Your delivery is delayed, and we don’t have a confirmed arrival date yet. We’ll send an update as soon as a new date is confirmed.','I’m writing to let you know your delivery is running late. We’ll share the next update when we have a confirmed date.'],guided:['I’m sorry your delivery is taking longer than expected. We don’t have a confirmed arrival date yet. We’ll contact you again as soon as the new date is confirmed.','Your delivery is taking longer than expected. I’m sorry for the delay. We’ll let you know as soon as we can confirm a new arrival date.']},
  notice:{title:'Maintenance notice',input:'Tell teammates that the reporting dashboard will be read-only on Tuesday from 2 to 3 p.m. IST for maintenance. They can view existing reports, not create new ones. Ask them to schedule edits outside that hour.',audience:'Internal reporting users',goal:'Explain what can and cannot be done',constraint:'Keep the window in IST and do not change it',plain:['The reporting dashboard will be read-only on Tuesday from 2 to 3 p.m. IST for maintenance. Existing reports will still be available, but you won’t be able to create new reports during that hour. Please schedule changes outside that window.','Tuesday, 2–3 p.m. IST: the reporting dashboard will be read-only. You can view existing reports, but please create or edit reports outside the maintenance window.'],guided:['Dashboard read-only for maintenance: Tuesday, 2–3 p.m. IST.\n\nYou can still view existing reports during this hour. New reports and edits won’t be available, so please schedule changes before 2 p.m. or after 3 p.m. IST.','On Tuesday from 2 to 3 p.m. IST, the reporting dashboard will be read-only for maintenance. Existing reports remain visible. Please create or edit reports outside that hour.']}
};
export const variants = ['plain','guided'];
export const modes = ['fixture','ollama'];
export const traffic = ['qa_manual','synthetic_fixture','consenting_test'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const props = ['time','distinct_id','$insert_id','session_id','variant','scenario','traffic_type','engine','elapsed_seconds','attempt','schema_version'];
export function makeEvent(event, state, now=Date.now()){
  return {event,properties:{time:Math.floor(now/1000),distinct_id:state.user,$insert_id:state.id+'_'+state.seq,session_id:state.id,variant:state.variant,scenario:state.scenario,traffic_type:state.traffic_type,engine:state.engine,elapsed_seconds:Math.round(Math.max(0,(now-state.start)/1000)*10)/10,attempt:state.attempt,schema_version:1}};
}
export function assertEvent(v){
  if (!v || Object.keys(v).sort().join()!=='event,properties' || !events.includes(v.event)) throw Error('Unexpected event');
  const p=v.properties;
  if (!p || Object.keys(p).length!==props.length || props.some(k=>!Object.hasOwn(p,k))) throw Error('Payload is not allowlisted');
  if (!Number.isSafeInteger(p.time)||p.time<0||!uuid.test(p.distinct_id)||!uuid.test(p.session_id)||
    typeof p.$insert_id!=='string'||!p.$insert_id.startsWith(p.session_id+'_')||!/^\d{1,4}$/.test(p.$insert_id.slice(37))||
    !variants.includes(p.variant)||!Object.hasOwn(scenarios,p.scenario)||!traffic.includes(p.traffic_type)||
    !modes.includes(p.engine)||!Number.isFinite(p.elapsed_seconds)||p.elapsed_seconds<0||p.elapsed_seconds>86400||
    !Number.isSafeInteger(p.attempt)||p.attempt<0||p.attempt>50||p.schema_version!==1) throw Error('Unexpected property value');
  return v;
}
export function summaries(rows, windowSeconds=1200) {
  const groups=new Map();
  const seen=new Set();
  for(const e of rows.map(assertEvent)){
    const p=e.properties;if(seen.has(p.$insert_id))continue;seen.add(p.$insert_id);
    const a=groups.get(p.session_id)||[];a.push(e);groups.set(p.session_id,a);
  }
  return variants.map(variant=>{
    const counts=[0,0,0,0], times=[], editedTimes=[];
    let regenerated=0;
    for(const es of groups.values()){
      es.sort((a,b)=>Number(a.properties.$insert_id.slice(37))-Number(b.properties.$insert_id.slice(37)));
      const entry=es.findIndex(e=>e.event===steps[0]&&e.properties.variant===variant);if(entry<0)continue;
      const start=es[entry].properties.elapsed_seconds;
      const active=es.slice(entry).filter(e=>e.properties.variant===variant&&e.properties.elapsed_seconds>=start&&e.properties.elapsed_seconds-start<=windowSeconds);
      const generated=active.findIndex(e=>e.event===steps[1]);counts[0]++;
      if(generated<0)continue;counts[1]++;
      if(active.some(e=>e.event==='draft_regenerated'))regenerated++;
      const follow=active.slice(generated+1);
      const accepted=follow.findIndex(e=>e.event===steps[3]);
      const edited=follow.findIndex(e=>e.event===steps[2]);
      if(edited>=0&&(accepted<0||edited<accepted))counts[2]++;
      if(accepted>=0){const seconds=follow[accepted].properties.elapsed_seconds-start;counts[3]++;times.push(seconds);if(edited>=0&&edited<accepted)editedTimes.push(seconds);}
    }
    times.sort((a,b)=>a-b);editedTimes.sort((a,b)=>a-b);
    const mid=Math.floor(times.length/2);
    return {variant,counts,regenerated,median_seconds:!times.length?null:times.length%2?times[mid]:(times[mid-1]+times[mid])/2,accepted_after_edit:editedTimes.length};
  });
}
