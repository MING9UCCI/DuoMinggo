import { shuffle, normalize, makeQueue, gradeChoice, remapNumbers } from '../engine.js';
import { printBank } from '../print.js';
import { createLearn } from '../learn.js';
import { BANK, CHAPTER_LIST } from './bank.js';
import { makeDifferentVariant } from '../variants.js';
import { SUMMARY, CARDS, CHEAT, METHOD, EXAM } from './study.js';
import { buildLessons } from './lessons.js';

const $ = s => document.querySelector(s);
const main = $('#main');
const KEY = 'ai-final-quest-v1';
const ACCENT = '#baa5ff';
const bank = BANK;
const byId = id => bank.find(q => q.id === id);

const fresh = () => ({ version: 1, xp: 0, solved: [], wrong: {}, records: [], cards: {}, settings: { timer: false, sound: false }, session: null });
let data = fresh(), session = null, tick = null, view = 'home', storageFailed = false, audioCtx;
let setup = { chapter: 'all', type: 'mixed', count: 10 };
let fc = { ch: 'all', deck: 'all', i: 0, flipped: false };

try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.version === 1) {
    data = { ...fresh(), ...saved };
    data.settings = { ...fresh().settings, ...saved.settings };
    if (!Array.isArray(data.solved) || !Array.isArray(data.records) || typeof data.wrong !== 'object' || !data.wrong) data = fresh();
    if (!data.cards || typeof data.cards !== 'object') data.cards = {};
  }
} catch { storageFailed = true; }

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function save() {
  data.session = session;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { storageFailed = true; }
  $('#level').textContent = `LV. ${String(Math.floor(data.xp / 100) + 1).padStart(2, '0')}`;
  $('#storage-warning').textContent = storageFailed ? '현재 브라우저에서 저장이 제한되어 있습니다. 기록 내보내기를 이용해 주세요.' : '';
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 2800);
}
function stopTimer() { clearInterval(tick); tick = null; }
function render(html) { main.innerHTML = html; window.scrollTo({ top: 0, behavior: 'auto' }); main.focus({ preventScroll: true }); }
function sound(ok) {
  if (!data.settings.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    [ok ? 523 : 220, ok ? 784 : 164].forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + i * .09;
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + .13);
    });
  } catch { /* 소리 실패는 무시 */ }
}
async function ask(title, message) {
  const d = $('#confirm-dialog');
  $('#confirm-title').textContent = title; $('#confirm-message').textContent = message;
  d.showModal();
  return new Promise(resolve => {
    const done = v => { d.close(); $('#confirm-yes').onclick = null; $('#confirm-no').onclick = null; d.oncancel = null; resolve(v); };
    $('#confirm-yes').onclick = () => done(true);
    $('#confirm-no').onclick = () => done(false);
    d.oncancel = e => { e.preventDefault(); done(false); };
  });
}

// ───────── 문제 / 세션 도우미 ─────────
const TYPE_LABEL = { mc: '객관식', ox: 'OX', short: '단답형 · 직접 채점' };
const merged = (q, v) => (v ? { ...q, ...v } : q);
const qOf = entry => { const q = byId(entry.id); return q ? merged(q, entry.v) : null; };
const current = () => { const item = session.queue[session.index]; return merged(byId(item.id), item.v); };
const response = () => session.responses[session.index];
const source = q => `<p class="source">출처 · ${esc(q.source)}${q.gen ? ' · 계산형(응용 가능)' : ''}${q.pdf ? ` · <a href="${esc(q.pdf)}" target="_blank" rel="noopener">교안 그 쪽 열기 ↗</a>` : ''}</p>`;
function poolQs() {
  return bank.filter(q =>
    (setup.chapter === 'all' || String(q.ch) === setup.chapter) &&
    (setup.type === 'mixed' || (setup.type === 'calc' ? !!q.gen : q.type === setup.type)));
}
function buildVariantQueue(questions) {
  return shuffle(questions).map(q => {
    if (!q.gen) return { id: q.id, options: q.type === 'mc' ? shuffle(q.options) : [...q.options], variant: false };
    const v = makeDifferentVariant(q.gen, q.question);
    return { id: q.id, options: shuffle(v.options), v: { question: v.question, answer: v.answer, options: v.options, explanation: v.explanation }, variant: true };
  });
}
async function start(questions, mode = 'study') {
  if (session && !await ask('진행 중인 문제 풀이를 바꿀까요?', '새로 시작하면 현재 진행 중인 풀이는 종료됩니다. 얻은 경험치와 오답은 남습니다.')) return;
  const queue = mode === 'variant' ? buildVariantQueue(questions) : makeQueue(questions, setup.count);
  if (!queue.length) { toast('선택한 범위에 문제가 없어요.'); return; }
  session = { mode, queue, index: 0, responses: [], combo: 0, maxCombo: 0, xp: 0, startedAt: Date.now(), timer: data.settings.timer, deadline: null, remaining: null, revealed: false, draft: '' };
  save(); quiz();
}
function nav(fn) { stopTimer(); pause(); fn(); }
function pause() {
  if (session?.deadline) { session.remaining = Math.max(0, session.deadline - Date.now()); session.deadline = null; save(); }
  stopTimer();
}

// ───────── 홈 ─────────
function dday() {
  const diff = new Date(EXAM.at) - new Date();
  if (diff < -3600e3 * 3) return '시험 종료';
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(EXAM.at); b.setHours(0, 0, 0, 0);
  const d = Math.round((b - a) / 864e5);
  return d <= 0 ? 'D-DAY' : `D-${d}`;
}
const MENU = [
  ['learn', '학습 경로', 'LEARN PATH · 듀오링고식', '➜', () => { const m = learn.summary(); return `개념 카드 → 문제 → 즉시 해설 · 레슨 ${m.done}/${m.total} · 🔥 ${m.streak}일 · 오늘 ${m.today} XP`; }],
  ['bank', '문제은행', 'QUESTION BANK', '◈', () => `${bank.length}문제 · 객관식/OX/단답 · 해설 포함 · 계산형 ${bank.filter(q => q.gen).length}유형`],
  ['summary', '챕터 요약', 'CHAPTER NOTES', '▤', () => 'Ch.7~17 핵심 개념·공식·시험 함정 정리'],
  ['cards', '플래시카드', 'FLASHCARDS', '❖', () => `${CARDS.length}장 · 헷갈린 카드만 모아 복습`],
  ['cheat', '시험 직전 치트시트', 'CHEAT SHEET', '✦', () => '챕터별 공식 한 장 요약 · 시험 당일용'],
  ['method', '학습 방법', 'STUDY PLAN', '⚑', () => '12/15까지 일정 · 공부 사이클 · 과제 안내']
];
function home() {
  stopTimer(); view = 'home';
  const pct = Math.round(data.solved.length / bank.length * 100);
  const wrongN = Object.keys(data.wrong).length;
  render(`<section class="hero solo"><div><div class="eyebrow">AI FINAL EXAM · ${esc(EXAM.label)}</div><h1>인공지능 기말,<br><em>${dday()}</em></h1><p>${esc(EXAM.scope)}<br>학습 경로 → 문제은행 → 오답 응용, 이 순서로 가요.</p></div></section>
<div class="stats-strip"><div><small>누적 경험치</small><b>${data.xp}<span>XP</span></b></div><div><small>정복한 문제</small><b>${data.solved.length}<span>/ ${bank.length}</span></b></div><div><small>진행도</small><b>${pct}<span>%</span></b></div></div>
${session ? `<div class="resume"><div><strong>진행 중인 풀이가 있어요</strong><small>${session.mode === 'variant' ? '응용 재도전' : '문제은행'} · ${session.index + 1}/${session.queue.length}문제</small></div><button class="primary" data-action="resume">이어하기 →</button></div>` : ''}
<div class="section-label"><h2>무엇부터 할까요?</h2><span>MENU</span></div>
<div class="worlds">${MENU.map(([id, name, en, glyph, desc]) => `<button class="world-card${id === 'learn' ? ' dl-feature' : ''}" style="--accent:${ACCENT}" data-go="${id}"><div class="world-top"><span>${en}</span></div><div class="pixel-icon glyph" aria-hidden="true">${glyph}</div><h3>${name}</h3><p>${desc()}</p><div class="card-foot"><span></span><span class="arrow">↗</span></div></button>`).join('')}</div>
<div class="quick-links"><button class="quick" data-action="wrong"><span>↻</span><span><strong>오답 도감 · 응용 재도전</strong><small>놓친 ${wrongN}문제 · 숫자만 바꿔 다시</small></span><span class="arrow">→</span></button><button class="quick" data-action="records"><span>⚑</span><span><strong>나의 풀이 기록</strong><small>점수와 챕터별 성과</small></span><span class="arrow">→</span></button><a class="quick" href="../genai/"><span>✺</span><span><strong>생성형AI의 활용전략 기말</strong><small>5·6·7장 · 학습 경로 + 모의문제 75</small></span><span class="arrow">→</span></a><a class="quick" href="../semi/"><span>◆</span><span><strong>반도체와 생성형 AI 디자인 기말</strong><small>9~14주차 문제은행 100문제</small></span><span class="arrow">→</span></a></div>
<details class="notice"><summary>출처와 범위 안내</summary><p>강의자료(Chapter 7, 8, 10~17)를 바탕으로 직접 구성한 연습문제입니다. 실제 시험 문항·범위를 보장하지 않습니다. 저장 기록은 이 기기의 브라우저에만 남습니다.</p></details>`);
}

// ───────── 문제은행 ─────────
function setupPage() {
  stopTimer(); view = 'setup';
  const n = poolQs().length;
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><div class="eyebrow">QUESTION BANK</div><h1>문제은행</h1><p>범위와 유형을 골라 한 문제씩 풀어요. 정답을 누르면 해설이 바로 나와요.</p></div>
<div class="setup-grid"><section class="panel">
<label class="field">챕터<select id="chapter"><option value="all">전체 챕터 (${bank.length}문제)</option>${CHAPTER_LIST.map(c => `<option value="${c.ch}" ${setup.chapter === String(c.ch) ? 'selected' : ''}>${esc(c.name)} (${bank.filter(q => q.ch === c.ch).length})</option>`).join('')}</select></label>
<label class="field">문제 유형<select id="question-type">${[['mixed', '모두 섞기'], ['calc', '계산형만 (응용 가능)'], ['mc', '객관식'], ['ox', 'OX'], ['short', '단답형 · 직접 채점']].map(([v, l]) => `<option value="${v}" ${setup.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
<div class="field">문제 수<div class="segmented">${[10, 20, 50, 'all'].map(c => `<button class="chip ${setup.count === c ? 'active' : ''}" data-count="${c}" aria-pressed="${setup.count === c}">${c === 'all' ? '전체' : c + '문제'}</button>`).join('')}</div></div>
<p class="muted" style="margin-bottom:18px">선택 가능한 ${n}문제 중 ${setup.count === 'all' ? n : Math.min(setup.count, n)}문제를 무작위로 출제해요.</p>
<button class="primary full" data-action="start" ${n ? '' : 'disabled'}>풀기 시작 →</button>
<div class="actions"><button class="secondary" style="flex:1" data-action="print-sheet">🖨 문제지 PDF</button><button class="secondary" style="flex:1" data-action="print-answers">🖨 해설 포함 PDF</button></div>
<p class="muted" style="margin-top:14px">타이머 ${data.settings.timer ? 'ON' : 'OFF'} · 효과음 ${data.settings.sound ? 'ON' : 'OFF'} · 우측 상단 ⚙에서 변경</p></section>
<aside class="panel setup-info"><h2 style="font-size:18px;margin-bottom:15px">풀이 가이드</h2><ul class="info-list"><li><b>정답 +10 XP</b> · 3연속부터 +5 보너스</li><li><b>해설 바로 확인</b> · 정답/오답 모두 설명이 나와요</li><li><b>오답 도감</b> · 틀린 문제는 모이고, 숫자만 바꿔 다시 풀 수 있어요</li><li><b>자동 저장</b> · 중간에 멈춰도 이어갈 수 있어요</li></ul></aside></div>`);
}
function quiz() {
  stopTimer(); view = 'quiz';
  const q = current(), r = response(), item = session.queue[session.index], revealed = session.revealed;
  const isVar = !!item.v;
  render(`<div class="quiz-head"><button class="back" data-action="leave">← 잠시 쉬기</button><span class="quiz-meta">${session.index + 1} / ${session.queue.length}</span><div class="quiz-stats"><span>+${session.xp} XP</span><span class="combo">${session.combo} COMBO</span></div></div>
<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${session.queue.length}" aria-valuenow="${session.index}"><i style="width:${session.index / session.queue.length * 100}%"></i></div>
<div class="battle"><div class="avatar"><div class="slime" aria-hidden="true"></div><div><p>${r ? (r.correct ? '좋아요, 정확해요!' : '해설에서 힌트를 찾아봐요.') : revealed ? '내 답과 예시를 비교해 보세요.' : '천천히 생각해도 괜찮아요.'}</p><small>${session.mode === 'variant' ? '오답 응용 재도전' : '문제은행'}</small></div></div><div id="time" class="time">${session.timer ? '--' : '∞'}</div></div>
<section class="panel q-panel"><div class="badges"><span class="badge">${esc(q.chapter)}</span><span class="badge">${TYPE_LABEL[q.type]}</span>${isVar ? '<span class="badge variant">숫자 변형</span>' : ''}${session.mode === 'variant' && !isVar ? '<span class="badge">개념 문제 · 그대로 재출제</span>' : ''}</div>
<h1>${esc(q.question)}</h1>
${q.type === 'short'
    ? `<label class="muted" for="short-answer">생각한 답을 적어 보세요 (선택)</label><input id="short-answer" class="short-input" autocomplete="off" placeholder="여기에 답을 입력하세요" value="${esc(session.draft)}" ${revealed || r ? 'disabled' : ''}>${!revealed && !r ? '<button class="secondary full" data-action="reveal">예시 답안 확인</button>' : ''}`
    : `<div class="options ${q.type === 'ox' ? 'ox' : ''}">${item.options.map((o, i) => `<button class="option ${r ? (o === q.answer ? 'correct' : r.selected === o ? 'wrong' : '') : ''}" data-option="${i}" ${r ? 'disabled' : ''}>${q.type === 'mc' ? `<span class="number">${i + 1}</span>` : ''}<span>${esc(o)}</span>${r && o === q.answer ? ' <span aria-label="정답">✓</span>' : ''}${r && r.selected === o && !r.correct ? ' <span aria-label="오답">✕</span>' : ''}</button>`).join('')}</div>`}
${r || revealed ? `<div class="feedback ${r && !r.correct ? 'bad' : ''}" role="status"><h2>${r ? (r.timedOut ? '시간이 다 됐어요' : r.correct ? '정답이에요!' : '아쉬워요, 해설을 읽어 봐요') : '예시 답안을 확인해 보세요'}</h2><p class="answer">정답 · ${esc(q.answer.split(' / ')[0])}</p><p>${esc(q.type === 'mc' ? remapNumbers(q.explanation, q.options, item.options) : q.explanation)}</p>${q.type === 'short' && !r ? `<p class="muted">${normalize(session.draft) && q.aliases.some(a => normalize(a) === normalize(session.draft)) ? '입력한 답이 예시와 일치해요.' : '핵심 의미가 맞는지 확인한 후 직접 채점해 주세요.'}</p><div class="self-actions"><button class="secondary" data-self="wrong">다시 공부할래요</button><button class="primary" data-self="correct">맞혔어요</button></div>` : ''}${source(q)}</div>` : ''}
${r ? `<div class="next-wrap"><button class="primary full" data-action="next">${session.index === session.queue.length - 1 ? '결과 보기' : '다음 문제 →'}</button></div>` : ''}</section>
<p class="notice">키보드: 1~4 / O·X / Enter</p>`);
  if (!r && !revealed) runTimer();
}
function runTimer() {
  if (!session.timer) return;
  const q = current();
  if (!session.deadline) { session.deadline = Date.now() + (session.remaining ?? ({ mc: 30, ox: 20, short: 45 }[q.type] * 1000)); session.remaining = null; save(); }
  const update = () => {
    if (view !== 'quiz' || response() || session.revealed) { stopTimer(); return; }
    const left = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
    $('#time').textContent = `${left}s`; $('#time').classList.toggle('warning', left <= 5);
    if (left === 0) answer(false, null, true);
  };
  update();
  if (!response()) tick = setInterval(update, 200);
}
function answer(correct, selected = null, timedOut = false) {
  if (!session || response()) return;
  stopTimer();
  const item = session.queue[session.index], q = current();
  session.combo = correct ? session.combo + 1 : 0;
  session.maxCombo = Math.max(session.maxCombo, session.combo);
  const xp = correct ? 10 + (session.combo >= 3 ? 5 : 0) : 0;
  session.xp += xp; data.xp += xp;
  const chosen = timedOut ? '시간 초과' : selected ?? session.draft;
  session.responses.push({ id: q.id, correct, selected: chosen, timedOut, v: item.v });
  if (correct) { if (!data.solved.includes(q.id)) data.solved.push(q.id); delete data.wrong[q.id]; }
  else data.wrong[q.id] = { selected: chosen, at: Date.now() };
  session.deadline = null; session.remaining = null; session.revealed = true;
  save(); sound(correct); quiz();
}
function reveal() {
  if (current().type !== 'short' || response() || session.revealed) return;
  stopTimer();
  session.draft = $('#short-answer').value; session.revealed = true; session.deadline = null;
  save(); quiz();
}
function next() {
  if (!response()) return;
  if (session.index === session.queue.length - 1) { finish(); return; }
  session.index++; session.revealed = false; session.draft = ''; session.deadline = null; session.remaining = null;
  save(); quiz();
}
function finish() {
  stopTimer();
  const rec = { id: session.startedAt, mode: session.mode, responses: session.responses, xp: session.xp, maxCombo: session.maxCombo, total: session.queue.length, at: Date.now() };
  data.records.unshift(rec); data.records = data.records.slice(0, 50);
  session = null; save(); result(rec);
}
function reviewHTML(entries) {
  return entries.map(entry => {
    const q = qOf(entry);
    return q ? `<details class="review-item"><summary>${esc(q.question.split('\n')[0])}</summary><div class="review-body"><p class="muted">${esc(q.chapter)}${entry.v ? ' · 숫자 변형' : ''}</p>${entry.selected !== undefined ? `<p>내 답 · ${esc(entry.selected || '답안 없음')}</p>` : ''}<p style="color:var(--accent)">정답 · ${esc(q.answer.split(' / ')[0])}</p><p>${esc(q.explanation)}</p></div></details>` : '';
  }).join('');
}
function result(rec) {
  view = 'result';
  const n = rec.responses.filter(r => r.correct).length, score = Math.round(n / rec.total * 100);
  const missed = rec.responses.filter(r => !r.correct);
  const chapters = [...new Set(rec.responses.map(r => byId(r.id)?.chapter))];
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button></div>
<section class="panel result"><div class="eyebrow" style="justify-content:center;margin-bottom:22px">RESULT</div><div class="slime" aria-hidden="true"></div>
<h1>${score >= 90 ? '거의 완벽해요!' : score >= 60 ? '한 단계 더 올랐어요!' : '틀린 곳이 곧 공부할 곳이에요'}</h1><p class="muted">${rec.mode === 'variant' ? '오답 응용 재도전' : '문제은행'} · ${rec.total}문제</p>
<div class="score">${score}<small> / 100</small></div><p>정답 ${n}개 · 오답 ${rec.total - n}개</p><p class="muted">+${rec.xp} XP · 최고 ${rec.maxCombo}콤보</p>
<div class="chapter-result">${chapters.map(c => { const rs = rec.responses.filter(r => byId(r.id)?.chapter === c), ok = rs.filter(r => r.correct).length; return `<p><span>${esc(c)}</span><span>${ok}/${rs.length}</span></p><div class="mini-bar"><i style="width:${ok / rs.length * 100}%"></i></div>`; }).join('')}</div>
<div class="actions">${missed.length ? `<button class="primary" data-retry-record="${rec.id}">틀린 ${missed.length}문제 숫자 바꿔 다시</button>` : ''}<button class="secondary" data-action="home">홈으로</button></div></section>
${missed.length ? `<div class="section-label" style="margin-top:30px"><h2>이번 오답</h2></div>${reviewHTML(missed)}` : ''}`);
}
function wrongPage() {
  stopTimer(); view = 'wrong';
  const ids = Object.keys(data.wrong).filter(id => byId(id));
  const calcN = ids.filter(id => byId(id).gen).length;
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><h1>오답 도감 <span style="color:var(--accent)">${ids.length}</span></h1><p>틀린 계산 문제는 숫자만 바뀌어 나와요. 개념 문제는 그대로 다시 나와요.</p></div>
${ids.length ? `<button class="primary full" style="margin-bottom:8px" data-action="variant">응용 재도전 시작 (${ids.length}문제 · 숫자 변형 ${calcN})</button><p class="muted" style="margin-bottom:22px">맞히면 도감에서 사라져요.</p>${reviewHTML(ids.map(id => ({ id, selected: data.wrong[id].selected })))}` : '<div class="panel empty"><h2>아직 모인 오답이 없어요.</h2><p>문제를 풀다 틀리면 여기에 모여요.</p></div>'}`);
}
function recordsPage() {
  stopTimer(); view = 'records';
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><h1>나의 풀이 기록</h1><p>최근 50번의 풀이가 저장돼요.</p></div><div class="panel">${data.records.length ? data.records.map(r => `<div class="record-row"><div><strong>${r.mode === 'variant' ? '오답 응용 재도전' : '문제은행'}</strong><small>${new Date(r.at).toLocaleDateString('ko-KR')} · ${r.total}문제</small></div><div><b>${Math.round(r.responses.filter(x => x.correct).length / r.total * 100)}점</b><button class="back" data-record="${r.id}" style="display:block">상세 보기 →</button></div></div>`).join('') : '<div class="empty"><h2>첫 풀이를 기다리고 있어요.</h2></div>'}</div>`);
}

// ───────── 요약 · 카드 · 치트시트 · 학습 방법 ─────────
function summaryPage(open = null) {
  stopTimer(); view = 'summary';
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><div class="eyebrow">CHAPTER NOTES</div><h1>챕터별 핵심 요약</h1><p>한 번 훑고 바로 카드·문제로 꺼내 보세요. “함정”은 시험에서 자주 틀리는 포인트예요.</p></div>
${SUMMARY.map(s => `<details class="review-item sum" ${open === s.ch ? 'open' : ''}><summary>${esc(s.title)} <small>${esc(s.tag)}</small></summary><div class="review-body"><ul class="sum-points">${s.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="trap"><b>함정 체크</b><ul>${s.traps.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="actions"><button class="secondary" data-chapter-quiz="${s.ch}">이 챕터 문제 풀기</button><button class="secondary" data-chapter-cards="${s.ch}">이 챕터 카드</button></div></div></details>`).join('')}`);
}
function deck() {
  return CARDS.filter(c => (fc.ch === 'all' || String(c.ch) === fc.ch) && (fc.deck === 'all' || (fc.deck === 'unsure' ? data.cards[c.id] === 'unsure' : !data.cards[c.id])));
}
function cardsPage() {
  stopTimer(); view = 'cards';
  const d = deck();
  if (fc.i >= d.length) fc.i = Math.max(0, d.length - 1);
  const c = d[fc.i];
  const known = CARDS.filter(x => data.cards[x.id] === 'known').length, unsure = CARDS.filter(x => data.cards[x.id] === 'unsure').length;
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><div class="eyebrow">FLASHCARDS</div><h1>플래시카드</h1><p>외웠어요 ${known} · 헷갈려요 ${unsure} · 전체 ${CARDS.length}장</p></div>
<details class="fc-details"><summary>챕터·묶음 선택</summary><div class="fc-filters"><label class="field">챕터<select id="fc-ch"><option value="all">전체</option>${CHAPTER_LIST.map(x => `<option value="${x.ch}" ${fc.ch === String(x.ch) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label class="field">카드 묶음<select id="fc-deck">${[['all', '전체'], ['unsure', '헷갈려요만'], ['new', '아직 안 본 카드']].map(([v, l]) => `<option value="${v}" ${fc.deck === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></details>
${c ? `<p class="muted" style="text-align:center">${fc.i + 1} / ${d.length} · ${esc(byChapter(c.ch))}</p>
<button class="flash ${fc.flipped ? 'flipped' : ''}" data-action="flip" aria-label="카드 뒤집기"><small>${fc.flipped ? '답' : '질문 · 눌러서 뒤집기'}</small><span>${esc(fc.flipped ? c.back : c.front)}</span></button>
<div class="fc-actions"><button class="secondary" data-action="prev" ${fc.i === 0 ? 'disabled' : ''}>← 이전</button><button class="secondary" data-card="unsure">헷갈려요</button><button class="primary" data-card="known">알아요</button></div>`
      : '<div class="panel empty"><h2>이 묶음에 카드가 없어요.</h2><p>다른 챕터나 묶음을 선택해 보세요.</p></div>'}
<p style="text-align:center;margin-top:18px"><button class="back" data-action="reset-cards">카드 진행 초기화</button></p>`);
}
const byChapter = ch => CHAPTER_LIST.find(c => c.ch === ch)?.name || '';
function cheatPage() {
  stopTimer(); view = 'cheat';
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><div class="eyebrow">CHEAT SHEET</div><h1>시험 직전 치트시트</h1><p>공식과 핵심 문장만 모았어요. 시험 당일 아침에 한 번 훑으세요.</p></div>
<div class="cheat">${CHEAT.map(s => `<section class="panel"><h2>${esc(s.title)}</h2><ul>${s.rows.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>`).join('')}</div>`);
}
function methodPage() {
  stopTimer(); view = 'method';
  render(`<div class="page-heading"><button class="back" data-action="home">← 홈</button><div class="eyebrow">STUDY PLAN</div><h1>학습 방법</h1><p>${esc(EXAM.label)} 기말고사까지의 공부 흐름이에요.</p></div>
<section class="panel method"><h2>공부 원칙</h2>${METHOD.principles.map(([t, d]) => `<p><b>${esc(t)}</b><br><span class="muted">${esc(d)}</span></p>`).join('')}</section>
<section class="panel method"><h2>한 챕터 사이클</h2><ul>${METHOD.cycle.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
<section class="panel method"><h2>일정 제안</h2><ul>${METHOD.plan.map(([d, t]) => `<li><b>${esc(d)}</b> · ${esc(t)}</li>`).join('')}</ul></section>
<section class="panel method"><h2>시험·과제 메모</h2><ul>${METHOD.exam.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>`);
}

// ───────── 이벤트 ─────────
async function action(a) {
  if (a === 'home') nav(home);
  if (a === 'start') await start(poolQs());
  if (a === 'resume') quiz();
  if (a === 'wrong') nav(wrongPage);
  if (a === 'records') nav(recordsPage);
  if (a === 'leave') nav(home);
  if (a === 'reveal') reveal();
  if (a === 'next') next();
  if (a === 'variant') await start(Object.keys(data.wrong).map(byId).filter(Boolean), 'variant');
  if (a === 'print-sheet' || a === 'print-answers') { if (!printBank({ bank, chapters: CHAPTER_LIST, title: document.title, chapter: setup.chapter, withAnswers: a === 'print-answers', esc })) toast('인쇄할 문제가 없어요.'); else toast('인쇄 창에서 "PDF로 저장"을 고르세요.'); }
  if (a === 'flip') { fc.flipped = !fc.flipped; cardsPage(); }
  if (a === 'prev') { fc.i = Math.max(0, fc.i - 1); fc.flipped = false; cardsPage(); }
  if (a === 'reset-cards' && await ask('카드 진행을 초기화할까요?', '“알아요/헷갈려요” 표시가 모두 지워집니다.')) { data.cards = {}; fc.i = 0; fc.flipped = false; save(); cardsPage(); }
}
const GO = { learn: () => learn.open(), bank: setupPage, summary: () => summaryPage(), cards: cardsPage, cheat: cheatPage, method: methodPage };

main.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.action) await action(d.action);
  if (d.go) nav(GO[d.go]);
  if (d.count) { setup.count = d.count === 'all' ? 'all' : Number(d.count); setupPage(); }
  if (d.option !== undefined && view === 'quiz') {
    const selected = session.queue[session.index].options[Number(d.option)];
    answer(gradeChoice(current(), selected), selected);
  }
  if (d.self && session?.revealed && !response()) answer(d.self === 'correct');
  if (d.record) { const r = data.records.find(r => String(r.id) === d.record); if (r) result(r); }
  if (d.retryRecord) {
    const r = data.records.find(r => String(r.id) === d.retryRecord);
    if (r) await start(r.responses.filter(x => !x.correct).map(x => byId(x.id)).filter(Boolean), 'variant');
  }
  if (d.chapterQuiz) { setup = { chapter: d.chapterQuiz, type: 'mixed', count: 10 }; setupPage(); }
  if (d.chapterCards) { fc = { ch: d.chapterCards, deck: 'all', i: 0, flipped: false }; cardsPage(); }
  if (d.card) {
    const c = deck()[fc.i];
    if (c) { data.cards[c.id] = d.card; save(); }
    fc.flipped = false;
    if (fc.deck !== 'all') { /* 묶음이 줄어드니 같은 인덱스가 다음 카드 */ } else fc.i = Math.min(fc.i + 1, deck().length - 1);
    cardsPage();
  }
});
main.addEventListener('change', e => {
  if (e.target.id === 'chapter') { setup.chapter = e.target.value; setupPage(); }
  if (e.target.id === 'question-type') { setup.type = e.target.value; setupPage(); }
  if (e.target.id === 'fc-ch') { fc.ch = e.target.value; fc.i = 0; fc.flipped = false; cardsPage(); }
  if (e.target.id === 'fc-deck') { fc.deck = e.target.value; fc.i = 0; fc.flipped = false; cardsPage(); }
});
main.addEventListener('input', e => { if (e.target.id === 'short-answer') { session.draft = e.target.value; save(); } });
$('.brand').addEventListener('click', e => { e.preventDefault(); nav(home); });
$('#settings-open').onclick = () => {
  if (view === 'quiz') pause();
  $('#timer-setting').checked = data.settings.timer; $('#sound-setting').checked = data.settings.sound;
  $('#settings').showModal();
};
$('#timer-setting').onchange = e => { data.settings.timer = e.target.checked; save(); toast('타이머 설정은 다음 풀이부터 적용됩니다.'); };
$('#sound-setting').onchange = e => { data.settings.sound = e.target.checked; save(); sound(true); };
$('#settings').addEventListener('close', () => {
  if (view === 'setup') setupPage();
  if (view === 'quiz' && !response() && !session.revealed) runTimer();
});
$('#reset').onclick = async () => {
  $('#settings').close();
  if (await ask('학습 기록을 초기화할까요?', '이 기기의 경험치, 오답, 카드 진행, 풀이 기록을 모두 지웁니다. 되돌릴 수 없습니다.')) {
    stopTimer(); data = fresh(); session = null; save(); home(); toast('학습 기록을 초기화했습니다.');
  }
};
$('#export').onclick = () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'ai-final-records.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('학습 기록을 파일로 내보냈습니다.');
};
document.addEventListener('keydown', e => {
  if (e.repeat || document.querySelector('dialog[open]') || view !== 'quiz' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.matches('input,textarea,select')) { if (e.key === 'Enter' && e.target.id === 'short-answer') { e.preventDefault(); reveal(); } return; }
  if (e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) return;
  if (response()) { if (e.key === 'Enter') { e.preventDefault(); next(); } return; }
  if (current().type === 'short') { if (e.key === 'Enter' && !session.revealed) { e.preventDefault(); reveal(); } return; }
  let i = /^[1-4]$/.test(e.key) ? Number(e.key) - 1 : -1;
  if (current().type === 'ox') { if (e.key.toLowerCase() === 'o') i = 0; if (e.key.toLowerCase() === 'x') i = 1; }
  const opts = session.queue[session.index].options;
  if (i >= 0 && i < opts.length) { e.preventDefault(); answer(gradeChoice(current(), opts[i]), opts[i]); }
});
window.addEventListener('pagehide', () => { if (session) save(); });

const learn = createLearn({
  main, key: KEY, bank, remapNumbers, chapters: CHAPTER_LIST, summary: SUMMARY, lessons: buildLessons(bank, CHAPTER_LIST, SUMMARY), chunk: 3, esc, normalize, shuffle, sound, ask, toast,
  addXp: n => { data.xp += n; save(); },
  onOpen: () => { stopTimer(); view = 'learn'; },
  home: () => nav(home)
});

// ───────── 시작 ─────────
document.documentElement.style.setProperty('--accent', ACCENT);
{
  const valid = new Set(bank.map(q => q.id));
  data.solved = data.solved.filter(id => valid.has(id));
  data.wrong = Object.fromEntries(Object.entries(data.wrong).filter(([id]) => valid.has(id)));
  session = data.session;
  if (session && (!session.queue?.length || session.index >= session.queue.length || session.queue.some(q => !valid.has(q.id)))) session = null;
  save(); home();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
}
