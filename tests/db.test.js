import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, CHAPTER_LIST } from '../db/bank.js';
import { SUMMARY, CARDS, CHEAT, EXAM } from '../db/study.js';

test('데이터베이스 문제은행: 100문제, 7~11장, 유효한 보기와 해설', () => {
  assert.equal(BANK.length, 100);
  assert.equal(new Set(BANK.map(q => q.id)).size, 100);
  assert.deepEqual(CHAPTER_LIST.map(c => c.ch), [7, 8, 9, 10, 11]);
  for (const q of BANK) {
    assert.ok(q.explanation.length > 15, q.id);
    if (q.type === 'mc') { assert.equal(q.options.length, 4, q.id); assert.equal(new Set(q.options).size, 4, q.id); assert.ok(q.options.includes(q.answer), q.id); }
    if (q.type === 'ox') assert.ok(['O', 'X'].includes(q.answer), q.id);
    if (q.type === 'short') assert.ok(q.aliases.length, q.id);
  }
  for (const c of CHAPTER_LIST) assert.ok(BANK.filter(q => q.ch === c.ch).length >= 15, c.name);
  assert.equal(SUMMARY.length, 5);
  assert.ok(CARDS.length >= 40 && CHEAT.length === 5);
  assert.ok(EXAM.at === null || !Number.isNaN(new Date(EXAM.at).getTime()));
});
