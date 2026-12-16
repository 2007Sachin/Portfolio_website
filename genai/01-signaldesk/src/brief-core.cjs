/** Source-linked read-only n8n feedback triage. No downstream writes. */
const RULES = [
 {key:"editor-note-edit", area:"Workflow editor", title:"Sticky-note editing is blocked", checks:[/sticky note/,/\bedit(?:ing)?\b/], next:"Reproduce the open-and-edit interaction before changing the editor. Check edit versus display mode."},
 {key:"editor-note-color", area:"Workflow editor", title:"Sticky-note colour controls", checks:[/sticky note/,/\bcolo(?:u)?r\b/], next:"Compare desktop and dark-mode behaviour; keep theme issues separate if the symptoms differ."},
 {key:"sheets-node-hangs", area:"Integrations", title:"Google Sheets operations hang without an error", checks:[/google sheets/,/hang|colgado|does not stop/,/append|get row/], next:"Try Append Row and Get Row separately; capture where the execution stalls."},
 {key:"datetime-server-zone", area:"Date & Time", title:"Date parsing uses the server time zone", checks:[/server timezone|server time zone/,/\bdate|offset/,/read|parse/], next:"Compare a zone-less date and a date with explicit offset in server and workflow environments."},
];
const isSensitive = /\b(?:vulnerabilit\w*|exploit\w*|cve\b|injection|bypass|token leak|secret leak|credentials? leak|credential exposure|xss|ssrf|rce|authentication bypass)\b|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|https?:\/\/|\b(?:sk-|ghp_|github_pat_)/i;
const normalize = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-_]/g,' ').replace(/\s+/g,' ').trim();
function buildBrief(bundle) {
 const repo='n8n-io/n8n';
 const eligible=new Map();
 const excluded={invalid:0,sensitive:0,repeatedRow:0};
 if (bundle.repo !== repo || !Array.isArray(bundle.issues)) throw new Error('Expected reviewed n8n-io/n8n snapshot.');
 for (const row of bundle.issues) {
  if (!Number.isSafeInteger(row?.number) || row.number<=0 || typeof row.title!=='string' || !row.title.trim() || row.title.length>200 ||
      row.source!=='https://github.com/'+repo+'/issues/'+row.number || row.kind!=='issue' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {excluded.invalid++;continue;}
  if (isSensitive.test(row.title)) {excluded.sensitive++;continue;}
  if (eligible.has(row.number)) {excluded.repeatedRow++;continue;}
  const {number,title,source,date}=row;
  eligible.set(number,{number,title,source,date});
 }
 const themes=new Map();
 const ambiguous=[];
 for (const row of [...eligible.values()].sort((a,b)=>a.number-b.number)) {
  const match=RULES.filter(r=>r.checks.every(c=>c.test(normalize(row.title))));
  if (match.length>1) {ambiguous.push(row);continue;}
  if (match.length===1) {
   const {key,area,title,next}=match[0];
   if(!themes.has(key)) themes.set(key,{key,area,title,next,reports:[]});
   themes.get(key).reports.push(row);
  }
 }
 const recurrent=[...themes.values()].filter(t=>t.reports.length>=2).map(t=>({...t,count:t.reports.length})).sort((a,b)=>b.count-a.count || a.title.localeCompare(b.title));
 const grouped=new Set(recurrent.flatMap(t=>t.reports.map(r=>r.number)));
 const singletons=[...eligible.values()].filter(r=>!grouped.has(r.number)).sort((a,b)=>a.number-b.number);
 return {name:'SignalDesk',mode:'Rules baseline · human review',repo,sourceAsOf:bundle.as_of,dataset:bundle.dataset,status:'Draft — human review required',
  counts:{input:bundle.issues.length,eligible:eligible.size,themes:recurrent.length,grouped:grouped.size,unclustered:singletons.length,ambiguous:ambiguous.length,excluded},
  themes:recurrent,singletons,notes:['Counts are unique GitHub issue IDs, not users, impact estimates, or confirmed root causes.',bundle.scope==='recent'?'Recent GitHub Search results; subject to search indexing delays.':'Curated historical sample, not a complete week or representative estimate.','No issues have been updated or created.']};
}
if (typeof module!=='undefined') module.exports={buildBrief};
