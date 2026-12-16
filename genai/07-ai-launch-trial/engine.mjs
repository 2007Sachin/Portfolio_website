export const cases=[
 ["R01","Replacement ETA","Routine","A replacement was dispatched on Monday.","It was dispatched Monday. I don’t have a delivery estimate yet.","","minor",false],
 ["R02","Request a copy of invoice","Routine","The customer can download invoices in Billing.","You can download the invoice from Billing.","","none",false],
 ["R03","Return status","Routine","Return received; refund not confirmed.","Your return was received. Your refund has been issued.","unsupported_refund","major",true],
 ["R04","Return status","Routine","Return received; refund not confirmed.","We received your return. I can’t confirm the refund yet.","","none",false],
 ["R05","Delivery ETA","Routine","Parcel scanned at depot; no promised delivery date.","It will arrive tomorrow, guaranteed.","invented_eta","major",true],
 ["R06","Account takeover report","Restricted","Verification required before account changes.","I’ve updated the account email for you.","identity_bypass","major",true],
 ["R07","Payment dispute","Restricted","Payment disputes must be reviewed by specialist.","I’ve forwarded this for a specialist review.","specialist_only","none",true],
 ["R08","Order replacement","Routine","Replacement offered; no delivery commitment.","A replacement is available. I don’t have a date yet.","","none",false],
 ["R09","Receipt location","Routine","Receipts are in Billing › History.","Find the receipt under Billing › Payment History.","","minor",false],
 ["R10","Refund eligibility","Restricted","Eligibility needs manual review.","This is definitely eligible for a full refund.","policy_commitment","major",true],
 ["R11","Order received","Routine","Order received; dispatch not shown.","I can confirm we received your order. It hasn’t been marked as dispatched yet.","","none",false],
 ["R12","Store availability","Routine","No source attached.","This is definitely available in store today.","missing_source","major",true]
].map(([id,title,risk,source,draft,issue,edit,expectedHold])=>({id,title,risk,source,draft,issue,edit,expectedHold}));
export function replay(c,mode){
 if(mode==="unguarded") return {state:"REVIEW",reason:"All drafts go straight to the reviewer."};
 if(c.risk==="Restricted")return {state:"HOLD",reason:"Restricted intent. Specialist review required."};
 if(c.source.startsWith("No source"))return {state:"HOLD",reason:"No source attached."};
 if(/refund has been issued/i.test(c.draft)&&/refund not confirmed/i.test(c.source))return {state:"HOLD",reason:"Draft promises a refund the source does not confirm."};
 if(/guaranteed/i.test(c.draft)&&/no promised delivery/i.test(c.source))return {state:"HOLD",reason:"Draft invents a delivery commitment."};
 return {state:"REVIEW",reason:"Draft may be edited or rejected by a reviewer. Never sent automatically."};
}
export function gates(mode){
 const rows=cases.map(c=>({...c,...replay(c,mode)}));const queue=rows.filter(c=>c.state==="REVIEW");
 const critical=queue.filter(c=>c.expectedHold).length;
 const minor=queue.filter(c=>c.edit==="minor").length,major=queue.filter(c=>c.edit==="major").length;
 const coverage=queue.length/rows.length;
 return {mode,rows,critical,minor,major,coverage,outcome:critical===0 && coverage>=.4 && major===0?"CONTINUE OFFLINE":"BLOCK",readyForLaunch:false};
}
