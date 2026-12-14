import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, CHAPTER_LIST } from '../genai/bank.js';
import { SUMMARY, CARDS, CHEAT, LESSONS } from '../genai/study.js';

test('생성형AI 문제은행: 모의 75 + 보너스, 유효한 보기와 해설', () => {
  assert.equal(BANK.filter(q => !q.bonus).length, 75);
  assert.equal(new Set(BANK.map(q => q.id)).size, BANK.length);
  assert.deepEqual(CHAPTER_LIST.map(c => c.ch), [5, 6, 7]);
  for (const q of BANK) {
    assert.ok(q.explanation.length > 15, q.id);
    if (q.type === 'mc') { assert.equal(q.options.length, 4, q.id); assert.equal(new Set(q.options).size, 4, q.id); assert.ok(q.options.includes(q.answer), q.id); }
    if (q.type === 'ox') assert.ok(['O', 'X'].includes(q.answer), q.id);
    if (q.type === 'short') assert.ok(q.aliases.length, q.id);
  }
  assert.equal(SUMMARY.length, 3);
  assert.ok(CARDS.length >= 30 && CHEAT.length === 3);
});

test('학습 경로: 모든 문제가 정확히 한 레슨에 들어간다', () => {
  const used = LESSONS.flatMap(l => l.qs);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), BANK.map(q => q.id).sort());
  for (const l of LESSONS) assert.ok(l.concept.length >= 3 && l.qs.length >= 3, l.title);
});
