import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertEvent,summaries,scenarios} from '../public/model.mjs';
import sample from '../public/sample-data.mjs';
const rows=JSON.parse(readFileSync(new URL('../data/synthetic-events.json',import.meta.url)));
test('fixture counts and pre-generated preview agree and can distinguish optional edits',()=>{
  assert.deepEqual(summaries(rows),sample);
  assert.equal(rows.length,159);
  assert.equal(sample[0].counts[3],12);
  assert.equal(sample[1].counts[3],17);
  assert.ok(sample[1].accepted_after_edit<17);
});
test('duplicate batches do not alter counts, 1 second window prevents acceptance',()=>{
  assert.deepEqual(summaries([...rows,...rows]),sample);
  assert.deepEqual(summaries(rows,1).map(s=>s.counts),[[24,0,0,0],[24,0,0,0]]);
});
test('analytics validator rejects unnecessary field, raw distinct ID and unknown tag',()=>{
  for (const properties of [{...rows[0].properties,raw_prompt:'sensitive@example.test'},{...rows[0].properties,distinct_id:'name@example.test'},{...rows[0].properties,scenario:'comment'}]){
    assert.throws(()=>assertEvent({...rows[0],properties}));
  }
});
test('fixed sample constraints are represented in every generated example',()=>{
  for(const k of ['plain','guided']){
    scenarios.notice[k].forEach(x=>{assert.match(x,/2.{1,7}3 p\.m\. IST/);assert.match(x,/Tuesday/);assert.match(x,/read-only/);assert.match(x,/view existing|existing reports/i);});
    scenarios.delayed[k].forEach(x=>{assert.match(x,/delay|running late|longer than expected/);assert.match(x,/confirm/);assert.doesNotMatch(x,/guarantee|refund|tomorrow|this week/i);});
    scenarios.launch[k].forEach(x=>{assert.match(x,/dashboard/);assert.doesNotMatch(x,/migrat/i);});
  }
});
