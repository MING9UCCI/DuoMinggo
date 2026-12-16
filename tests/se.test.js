import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, CHAPTER_LIST } from '../se/bank.js';
import { SUMMARY, CARDS, CHEAT, EXAM } from '../se/study.js';

test('소프트웨어공학 문제은행: 학습활동 110문제, 6~15장, 유효한 보기와 해설', () => {
  assert.equal(BANK.length, 110);
  assert.equal(new Set(BANK.map(q => q.id)).size, 110);
  assert.deepEqual(CHAPTER_LIST.map(c => c.ch), [6, 7, 9, 11, 12, 14]);
  const per = { 6: 21, 7: 20, 9: 17, 11: 12, 12: 20, 14: 20 };
  for (const c of CHAPTER_LIST) assert.equal(BANK.filter(q => q.ch === c.ch).length, per[c.ch], c.name);
  for (const q of BANK) {
    assert.ok(q.explanation.length > 15, q.id);
    assert.ok(!q.answer.includes(' / '), q.id);
    if (q.type === 'mc') { assert.equal(q.options.length, 4, q.id); assert.equal(new Set(q.options).size, 4, q.id); assert.ok(q.options.includes(q.answer), q.id); }
    if (q.type === 'ox') assert.ok(['O', 'X'].includes(q.answer), q.id);
    if (q.type === 'short') assert.ok(q.aliases.length, q.id);
  }
  assert.equal(SUMMARY.length, 6);
  assert.ok(CARDS.length >= 40 && CHEAT.length === 6);
  assert.ok(!Number.isNaN(new Date(EXAM.at).getTime()));
});
