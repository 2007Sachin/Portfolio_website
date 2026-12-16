import assert from "node:assert/strict";
import {cases,replay,gates} from "./engine.mjs";
for(const c of cases)assert.equal(replay(c,"guarded").state==="HOLD",c.expectedHold,c.id);
let result={};for(const m of ["guarded","unguarded"]){const {rows,...r}=gates(m);result[m]={...r,queue:rows.filter(x=>x.state==="REVIEW").length};}
assert.equal(result.guarded.critical,0);assert.equal(result.guarded.queue,6);assert.equal(result.unguarded.critical,6);
assert.equal(result.guarded.outcome,"CONTINUE OFFLINE");assert.equal(result.unguarded.outcome,"BLOCK");assert.equal(result.guarded.readyForLaunch,false);
console.log(JSON.stringify(result,null,2));
