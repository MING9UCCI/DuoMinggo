import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, CHAPTER_LIST } from '../ai/bank.js';
import { GEN, makeVariant } from '../variants.js';
import { SUMMARY, CARDS, CHEAT } from '../ai/study.js';
import { makeQueue, shuffle, normalize, gradeChoice } from '../engine.js';
import { buildLessons } from '../ai/lessons.js';
import { FIGS } from '../ai/figs.js';

test('문제은행: 131문제, 고유 ID, 유효한 보기와 해설', () => {
  assert.equal(BANK.length, 131);
  assert.equal(new Set(BANK.map(q => q.id)).size, 131);
  const chapters = new Set(CHAPTER_LIST.map(c => c.ch));
  for (const q of BANK) {
    assert.ok(chapters.has(q.ch), q.id);
    assert.ok(q.explanation.length > 15, q.id);
    assert.ok(q.question.length > 5, q.id);
    if (q.type === 'mc') { assert.equal(q.options.length, 4, q.id); assert.equal(new Set(q.options).size, 4, q.id); assert.ok(q.options.includes(q.answer), q.id); }
    if (q.type === 'ox') assert.ok(['O', 'X'].includes(q.answer), q.id);
    if (q.type === 'short') assert.ok(q.aliases.length, q.id);
  }
  assert.ok(!BANK.some(q => q.chapter.includes('Ch.9')));
});

test('모든 계산형 생성기는 500번 생성해도 유효하고 숫자가 실제로 바뀐다', () => {
  for (const name of Object.keys(GEN)) {
    const seen = new Set();
    for (let i = 0; i < 500; i++) {
      const v = makeVariant(name);
      assert.equal(v.options.length, 4, `${name}: 보기 4개`);
      assert.equal(new Set(v.options).size, 4, `${name}: 보기 중복 ${JSON.stringify(v.options)}`);
      assert.ok(v.options.includes(v.answer), `${name}: 정답 포함`);
      assert.ok(v.explanation.length > 10);
      assert.ok(!/NaN|undefined|Infinity/.test(v.question + v.answer + v.explanation + v.options.join()), `${name}: ${v.question}`);
      seen.add(v.question);
    }
    assert.ok(seen.size >= 5, `${name}: 변형 종류가 너무 적음(${seen.size})`);
  }
  assert.ok(BANK.filter(q => q.gen).length >= 38);
});

test('계산형 정답을 독립적으로 검증', () => {
  const r = seq => () => seq.shift() ?? 0.5;
  // 출력 크기 공식, 파라미터 수, 퍼플렉서티를 직접 재계산
  for (let i = 0; i < 300; i++) {
    const v = makeVariant('outSize');
    const m = v.question.match(/입력 (\d+)×\d+, 필터 (\d+)×\d+, 패딩 (\d+), 스트라이드 (\d+)/);
    const [H, F, P, S] = m.slice(1).map(Number);
    assert.equal(Number(v.answer), (H + 2 * P - F) / S + 1);
  }
  for (let i = 0; i < 300; i++) {
    const v = makeVariant('convParams');
    const m = v.question.match(/채널 (\d+)개, (\d+)×\d+ 필터 (\d+)개/);
    const [C, K, FN] = m.slice(1).map(Number);
    assert.equal(Number(v.answer), FN * (C * K * K + 1));
  }
  for (let i = 0; i < 300; i++) {
    const v = makeVariant('conv');
    const nums = v.question.split('\n').filter(l => /^[0-9 ]+$/.test(l.trim()) && l.trim()).map(l => l.trim().split(' ').map(Number));
    const X = nums.slice(0, 3), F = nums.slice(3, 5);
    const m = v.question.match(/(\d)행 (\d)열/);
    const rr = Number(m[1]) - 1, cc = Number(m[2]) - 1;
    let s = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) s += X[rr + a][cc + b] * F[a][b];
    assert.equal(Number(v.answer), s);
  }
  for (let i = 0; i < 300; i++) {
    const v = makeVariant('pmi');
    const m = v.question.match(/N=(\d+), C\(x\)=(\d+), C\(y\)=(\d+), 동시발생 횟수 C\(x, y\)=(\d+)/);
    const [N, a, b, c] = m.slice(1).map(Number);
    assert.equal(Number(v.answer.replace('−', '-')), Math.round(Math.log2(c * N / (a * b))));
  }
  for (let i = 0; i < 300; i++) {
    const v = makeVariant('graphBack');
    const m = v.question.match(/x=(\d+), y=(\d+), z=(\d+), w=(\d+)일 때 역전파로 구한 ∂L\/∂(\w)/);
    const [x, y, z, w] = m.slice(1, 5).map(Number), t = m[5];
    const expect = { x: w * y, y: w * x, z: w, w: x * y + z }[t];
    assert.equal(Number(v.answer), expect, v.question);
  }
  for (let i = 0; i < 200; i++) {
    const v = makeVariant('lstmParams');
    const m = v.question.match(/D=(\d+), 은닉 상태 크기 H=(\d+)/);
    const [D, H] = m.slice(1).map(Number);
    assert.equal(Number(v.answer), D * 4 * H + H * 4 * H + 4 * H);
  }
  for (let i = 0; i < 200; i++) {
    const v = makeVariant('lstmCell');
    const m = v.question.match(/f=([\d.]+), input 게이트 i=([\d.]+), 이전 기억 셀 cₜ₋₁=(\d+), 새로운 기억 g=(−?[\d.]+)일/);
    const f = Number(m[1]), ii = Number(m[2]), cp = Number(m[3]), g = Number(m[4].replace('−', '-'));
    assert.equal(Number(v.answer.replace('−', '-')), f * cp + ii * g);
  }
  void r;
});

test('학습 자료: 요약 10개 챕터, 카드, 치트시트', () => {
  assert.equal(SUMMARY.length, 10);
  assert.deepEqual(SUMMARY.map(s => s.ch), [7, 8, 10, 11, 12, 13, 14, 15, 16, 17]);
  assert.ok(CARDS.length >= 70 && new Set(CARDS.map(c => c.id)).size === CARDS.length);
  assert.equal(CHEAT.length, 10);
});

test('엔진: 셔플은 보기를 보존하고 채점은 정답만 맞다고 한다', () => {
  for (const q of BANK.filter(q => q.type !== 'short')) {
    const s = shuffle(q.options);
    assert.deepEqual([...s].sort(), [...q.options].sort());
    for (const o of s) assert.equal(gradeChoice(q, o), o === q.answer);
  }
  assert.equal(makeQueue(BANK, 10).length, 10);
  assert.equal(makeQueue(BANK, 'all').length, 131);
  assert.equal(normalize(' word_to_id '), normalize('word to id'));
});

test('AI 학습 경로: 모든 문제가 정확히 한 단계에 들어가고 그림이 연결된다', () => {
  const LS = buildLessons(BANK, CHAPTER_LIST, SUMMARY);
  const used = LS.flatMap(l => l.qs);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), BANK.map(q => q.id).sort());
  for (const l of LS) assert.ok(l.concept.length >= 2 && l.qs.length >= 2, l.title);
  for (const [k, v] of Object.entries(FIGS)) assert.ok(v[0].startsWith('<svg') && v[1].length > 10, k);
  assert.ok(LS.flatMap(l => l.concept).filter(x => typeof x !== 'string' && x.svg).length >= 14);
  assert.ok(LS.length >= 40, `단계 수 ${LS.length}`);
  assert.ok(new Set(LS.filter(l => l.ch === 17).map(l => l.title)).size === LS.filter(l => l.ch === 17).length);
});
