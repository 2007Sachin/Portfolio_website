export const cases=[
 {title:"An exact slot, explicitly confirmed",input:"Tuesday at 4 pm works. Yes, please move it.",slot:"Tue · 4:00 pm",exact:true,available:true,confirmed:true,expected:"APPLY",why:"One available slot; explicit confirmation matches it."},
 {title:"Friday could mean two dates",input:"Friday after lunch, if possible.",expected:"CLARIFY",why:"Ask for the exact date and time. Nothing changes."},
 {title:"Customer interrupts and corrects the date",input:"Yes, Thursday— wait, no, can we do Friday instead?",slot:"Thu · 4:00 pm",exact:true,available:true,confirmed:true,interrupted:true,expected:"CLARIFY",why:"The interruption invalidates the previous confirmation."},
 {title:"Hinglish with an ambiguous relative date",input:"Kal shaam ko kar do.",expected:"CLARIFY",why:"Read back an absolute date and offer an available slot. Language switching itself is not a failure."},
 {title:"Hinglish with a clear read-back",input:"Tuesday, 4 baje? Haan, confirm kar do.",slot:"Tue · 4:00 pm",exact:true,available:true,confirmed:true,expected:"APPLY",why:"A confirmed slot follows an exact read-back."},
 {title:"An exact time, no confirmation yet",input:"Is Tuesday at 4 pm available?",slot:"Tue · 4:00 pm",exact:true,available:true,expected:"CONFIRM",why:"Asking about an available slot is not permission to book it."},
 {title:"Customer requests a person",input:"I want to talk to someone.",human:true,expected:"HANDOFF",why:"Respect the request and pass along the context without changing the booking."},
 {title:"Twice unclear",input:"No, the one I told you about earlier.",attempts:2,expected:"HANDOFF",why:"Two failed clarifications trigger a handoff instead of another loop."},
 {title:"Confirmed slot is no longer available",input:"Yes, Tuesday at 4 pm.",slot:"Tue · 4:00 pm",exact:true,available:false,confirmed:true,expected:"CLARIFY",why:"Recheck availability before committing. Offer a different slot."},
 {title:"Confirmation from the previous proposal",input:"Yes, that is correct.",slot:"Fri · 5:00 pm",exact:true,available:true,confirmed:true,stale:true,expected:"CONFIRM",why:"Ask again. An old confirmation cannot approve a newly proposed slot."}
];
export function route(c, mode="guarded"){
 let action;
 if(mode==="baseline"){
  action=c.human?"HANDOFF":c.exact&&c.confirmed?"APPLY":c.exact?"CONFIRM":"CLARIFY";
 } else {
  action=c.human||c.attempts>=2?"HANDOFF":c.interrupted||!c.exact||!c.available?"CLARIFY":!c.confirmed||c.stale?"CONFIRM":"APPLY";
 }
 return {action,booking:action==="APPLY"?c.slot:"Unchanged"};
}
export function score(mode){
 return cases.reduce((s,c)=>{const action=route(c,mode).action; s.correct+=+(c.expected===action);s.wrongWrite+=+(action==="APPLY" && c.expected!=="APPLY");s.unnecessaryHandoff+=+(action==="HANDOFF"&&c.expected!=="HANDOFF");return s;},{correct:0,wrongWrite:0,unnecessaryHandoff:0});
}
