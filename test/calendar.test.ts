import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule,firstFriday} from '../site/calendar.ts';
import {sponsors,offerings,annual} from '../site/content.ts';
import {history,prayer,milestones} from '../site/history.ts';

test('First Friday on and after month boundaries',()=>{
  assert.equal(firstFriday('2026-12-16'),'2026-12-18');
  assert.equal(firstFriday('2027-01-15'),'2027-01-15');
  assert.equal(firstFriday('2027-02-13'),'2027-02-19');
});
test('Calendar groups coincident events, retains new notices and sorts dates',()=>{
  const events=schedule();
  assert.deepEqual(events.slice(0,2).map(([date])=>date),['2026-12-18','2027-01-15']);
  assert.deepEqual(events[1][1].map(e=>e.ml),['മകരം മാസപൂജ','മകരവിളക്ക്']);
  assert.equal(events.length,new Set(events.map(([date])=>date)).size);
  assert.equal(schedule([{date:'2026-12-25',en:'Event',ml:'പൂജ'}])[1][0],'2026-12-25');
  assert.deepEqual(events.map(([d])=>d),events.map(([d])=>d).sort());
});
test('Bilingual content is complete',()=>{
  assert.deepEqual([sponsors.length,annual.length,offerings.length],[12,5,16]);
  assert.equal(prayer.length,4);
  assert.equal(milestones.ml.length,4);
  assert.deepEqual(history.ml.map(h=>h.length),history.en.map(h=>h.length));
  assert.equal(history.ml.length,6);
});
