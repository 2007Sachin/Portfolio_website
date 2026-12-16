import assert from "node:assert/strict";
import {cases,route,score} from "./engine.mjs";
for(const c of cases){assert.equal(route(c).action,c.expected,c.title);if(c.expected!=="APPLY")assert.equal(route(c).booking,"Unchanged")}
assert.deepEqual(score("guarded"),{correct:10,wrongWrite:0,unnecessaryHandoff:0});
assert.deepEqual(score("baseline"),{correct:6,wrongWrite:3,unnecessaryHandoff:0});
console.log(JSON.stringify({scenarioCount:cases.length,guarded:score("guarded"),baseline:score("baseline")},null,2));
