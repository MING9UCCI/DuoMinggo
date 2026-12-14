// 학습 경로 (듀오링고식) — 개념 카드 → 문제 → 즉시 피드백 → 틀린 문제는 레슨 끝에 다시.
// 과목마다 app.js에서 createLearn({...})으로 붙입니다. LESSONS가 없으면 요약(SUMMARY)과 문제은행으로 자동 구성합니다.

const UNIT_COLORS = ['#c4f579', '#8fb9ff', '#baa5ff', '#ffd988', '#ff9b9b', '#7fe3d0'];
const PATH_X = [0, 44, 64, 44, 0, -44, -64, -44];
const today = () => new Date().toLocaleDateString('sv-SE');
const yesterday = () => new Date(Date.now() - 864e5).toLocaleDateString('sv-SE');

export function createLearn(ctx) {
  const { main, bank, esc, normalize, shuffle } = ctx;
  const remap = ctx.remapNumbers || (t => t);
  const KEY = `${ctx.key}-learn`;
  const byId = id => bank.find(q => q.id === id);
  const cLi = x => (typeof x === 'string' ? `<li>${esc(x)}</li>` : `<li class="dl-fig">${x.svg}${x.cap ? `<small>${esc(x.cap)}</small>` : ''}</li>`);
  const cText = arr => arr.map(x => (typeof x === 'string' ? x : x.cap || '')).filter(Boolean);
  const fresh = () => ({ v: 1, done: {}, wrong: {}, streak: { last: '', n: 0 }, daily: { d: '', xp: 0 }, goal: 60 });
  let L = fresh(), S = null;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) L = { ...fresh(), ...s }; } catch { /* 저장 불가 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* 저장 불가 */ } };

  // ───── 레슨 구성 ─────
  const lessons = (ctx.lessons?.length ? ctx.lessons : autoLessons()).map((l, i) => ({ ...l, id: `L${String(i + 1).padStart(2, '0')}`, qs: l.qs.filter(byId) }));
  const units = ctx.chapters.map(c => ({ ...c, lessons: lessons.filter(l => l.ch === c.ch) })).filter(u => u.lessons.length);
  function autoLessons() {
    const out = [];
    for (const c of ctx.chapters) {
      const qs = bank.filter(q => q.ch === c.ch);
      if (!qs.length) continue;
      const s = ctx.summary?.find(x => x.ch === c.ch);
      const pts = s ? [...s.points, ...(s.traps || []).map(t => `⚠ 함정: ${t}`)] : [];
      const n = Math.max(1, Math.ceil(qs.length / 6));
      for (let i = 0; i < n; i++) {
        const a = Math.floor(i * pts.length / n), b = Math.max(a + 1, Math.floor((i + 1) * pts.length / n));
        out.push({ ch: c.ch, title: `${c.name.replace(/^Ch\.\d+\s*/, '')} ${i + 1}`, icon: ['📘', '🧠', '✏️', '🔍', '⚡', '🎯'][i % 6], concept: pts.slice(a, b), qs: qs.slice(Math.floor(i * qs.length / n), Math.floor((i + 1) * qs.length / n)).map(q => q.id) });
      }
    }
    return out;
  }
  const unlocked = (u, i) => i === 0 || !!L.done[u.lessons[i - 1].id];

  // ───── 공통 ─────
  let active = false;
  const isActive = () => active && !!main.querySelector('[data-learn-root]');
  function render(html) { main.innerHTML = `<div data-learn-root class="dl">${html}</div>`; window.scrollTo({ top: 0 }); }
  function speak(text) {
    try {
      const sy = window.speechSynthesis; if (!sy) { ctx.toast('이 브라우저는 읽어주기를 지원하지 않아요.'); return; }
      if (sy.speaking) { sy.cancel(); return; }
      const u = new SpeechSynthesisUtterance(text.replace(/[→·|]/g, ', ').replace(/⚠/g, '주의'));
      u.lang = 'ko-KR'; u.rate = 1.05; sy.speak(u);
    } catch { /* 무시 */ }
  }
  const hush = () => { try { window.speechSynthesis?.cancel(); } catch { /* 무시 */ } };
  function gainXp(n) {
    if (!n) return;
    if (L.daily.d !== today()) L.daily = { d: today(), xp: 0 };
    L.daily.xp += n; ctx.addXp(n); save();
  }
  function bumpStreak() {
    const t = today();
    if (L.streak.last === t) return false;
    L.streak.n = L.streak.last === yesterday() ? L.streak.n + 1 : 1; L.streak.last = t; save(); return true;
  }
  const streakN = () => (L.streak.last === today() || L.streak.last === yesterday() ? L.streak.n : 0);
  const dailyXp = () => (L.daily.d === today() ? L.daily.xp : 0);
  const label = q => q.aliases?.[0] || String(q.answer).split(' / ')[0];

  // ───── 경로 화면 ─────
  function path() {
    hush(); S = null; active = true; ctx.onOpen?.();
    const doneN = lessons.filter(l => L.done[l.id]).length, wrongN = Object.keys(L.wrong).filter(byId).length;
    const pct = Math.min(100, Math.round(dailyXp() / L.goal * 100));
    render(`<div class="dl-top"><button class="back" data-l="exit">← 홈</button><div class="dl-pills"><span title="연속 학습일">🔥 ${streakN()}</span><span title="오늘 XP">⚡ ${dailyXp()}</span><span title="완료한 레슨">📗 ${doneN}/${lessons.length}</span></div></div>
<section class="dl-goal"><div class="dl-ring" style="--p:${pct}"><span>${pct}%</span></div><div><b>오늘의 목표 ${L.goal} XP</b><small>${dailyXp() >= L.goal ? '목표 달성! 계속 가 볼까요?' : `${L.goal - dailyXp()} XP 남았어요 · 레슨 하나 ≈ 50 XP`}</small></div>${wrongN ? `<button class="secondary" data-l="review">↻ 오답 복습 ${wrongN}</button>` : ''}</section>
${units.map((u, ui) => {
      const color = UNIT_COLORS[ui % UNIT_COLORS.length], done = u.lessons.filter(l => L.done[l.id]).length;
      const next = u.lessons.findIndex(l => !L.done[l.id]);
      const boss = L.done[`U${u.ch}`];
      return `<section class="dl-unit" style="--u:${color}"><header><div><small>UNIT ${ui + 1}</small><h2>${esc(u.name)}</h2><p>${done}/${u.lessons.length} 레슨 완료</p></div><button class="dl-guide" data-l="notes" data-li="${u.ch}" aria-label="${esc(u.name)} 개념 노트">📖 노트</button></header>
<div class="dl-path">${u.lessons.map((l, i) => {
        const st = L.done[l.id] ? (L.done[l.id].perfect ? 'perfect' : 'done') : unlocked(u, i) ? 'open' : 'locked';
        const cur = i === next;
        return `<div class="dl-node-wrap" style="--x:${PATH_X[i % PATH_X.length]}px">${cur ? '<span class="dl-bubble">시작!</span>' : ''}<button class="dl-node ${st} ${cur ? 'current' : ''}" data-l="lesson" data-li="${l.id}" aria-label="${esc(l.title)} ${st === 'locked' ? '(잠김)' : st === 'open' ? '' : '(완료)'}"><span>${st === 'locked' ? '🔒' : st === 'perfect' ? '👑' : st === 'done' ? '✓' : l.icon || '★'}</span></button><small>${esc(l.title)}</small></div>`;
      }).join('')}
<div class="dl-node-wrap" style="--x:0px"><button class="dl-node boss ${boss ? 'done' : ''}" data-l="boss" data-li="${u.ch}" aria-label="${esc(u.name)} 총복습"><span>${boss ? '🏆' : '⚔️'}</span></button><small>단원 총복습${boss ? ` · ${boss.best}%` : ''}</small></div></div></section>`;
    }).join('')}
<p class="dl-foot">개념 카드로 배우고 → 바로 문제로 확인해요. 틀린 문제는 레슨 끝에 다시 나와요.<br>보기 순서는 매번 섞여요 (선택지 변형 대비).</p>`);
  }

  function notes(ch) {
    hush(); active = true;
    const u = units.find(x => String(x.ch) === String(ch));
    render(`<div class="dl-top"><button class="back" data-l="path">← 학습 경로</button></div><div class="page-heading" style="padding-top:8px"><div class="eyebrow">UNIT NOTES</div><h1>${esc(u.name)}</h1><p>레슨별 개념 카드를 한 번에 모았어요.</p></div>
${u.lessons.map(l => `<section class="panel dl-note"><h2>${l.icon || '★'} ${esc(l.title)}</h2><ul>${l.concept.map(cLi).join('')}</ul><button class="secondary" data-l="speak-note" data-li="${l.id}">🔊 듣기</button></section>`).join('')}`);
  }

  // ───── 레슨 진행 ─────
  function startLesson(l) {
    const qs = l.qs.map(id => ({ kind: 'q', id }));
    const c = l.concept || [];
    const steps = [];
    if (ctx.chunk) {
      const k = Math.max(1, Math.min(qs.length || 1, Math.ceil(c.length / ctx.chunk), 3));
      for (let i = 0; i < k; i++) {
        const cs = c.slice(Math.floor(i * c.length / k), Math.floor((i + 1) * c.length / k));
        if (cs.length) steps.push({ kind: 'concept', title: l.title, lines: cs, part: k > 1 ? i + 1 : 0, of: k });
        steps.push(...qs.slice(Math.floor(i * qs.length / k), Math.floor((i + 1) * qs.length / k)));
      }
    } else if (c.length > 3 && qs.length > 3) {
      const half = Math.ceil(c.length / 2), qh = Math.ceil(qs.length / 2);
      steps.push({ kind: 'concept', title: l.title, lines: c.slice(0, half), part: 1 }, ...qs.slice(0, qh), { kind: 'concept', title: l.title, lines: c.slice(half), part: 2 }, ...qs.slice(qh));
    } else { if (c.length) steps.push({ kind: 'concept', title: l.title, lines: c }); steps.push(...qs); }
    begin({ mode: 'lesson', id: l.id, title: l.title, steps, hearts: 5 });
  }
  function begin(base) {
    S = { ...base, i: 0, xp: 0, combo: 0, first: 0, firstTotal: base.steps.filter(s => s.kind === 'q').length, mistakes: 0, started: Date.now(), pick: null, input: '', tiles: false, result: null, opts: {} };
    for (const st of S.steps) if (st.kind === 'q') { const q = byId(st.id); S.opts[st.id] = q.type === 'mc' ? shuffle(q.options) : [...q.options]; }
    active = true; ctx.onOpen?.(); step();
  }
  const cur = () => S.steps[S.i];
  function head() {
    const pct = S.i / S.steps.length * 100;
    return `<div class="dl-lhead"><button class="dl-x" data-l="quit" aria-label="레슨 그만하기">✕</button><div class="dl-bar"><i style="width:${pct}%"></i></div><span class="dl-hearts" aria-label="하트 ${S.hearts}개">❤️ ${S.hearts}</span></div>`;
  }
  function step() {
    hush();
    const st = cur();
    if (!st) { complete(); return; }
    if (st.kind === 'concept') {
      render(`${head()}<section class="dl-card dl-concept"><div class="dl-mascot" aria-hidden="true">🦉</div><small>${S.mode === 'lesson' ? '새 개념' : ''}${st.part ? ` · ${st.part}/${st.of || 2}` : ''}</small><h1>${esc(st.title)}</h1><ul>${st.lines.map(cLi).join('')}</ul></section>
<div class="dl-actions"><button class="secondary" data-l="speak">🔊 듣기</button><button class="primary" data-l="next">알겠어요 →</button></div>`);
      return;
    }
    const q = byId(st.id), r = S.result, opts = S.opts[q.id];
    const typeLabel = { mc: '알맞은 답을 고르세요', ox: 'O 또는 X', short: '답을 입력하세요' }[q.type];
    let body = '';
    if (q.type === 'short' && !S.tiles) {
      body = `<input id="dl-input" class="short-input dl-input" autocomplete="off" placeholder="여기에 입력 (띄어쓰기·대소문자 무관)" value="${esc(S.input)}" ${r ? 'disabled' : ''}>${r ? '' : '<button class="dl-hint" data-l="tiles">💡 모르겠어요 — 보기에서 고를게요 (XP 절반)</button>'}`;
    } else {
      const choices = q.type === 'short' ? (S.tileOpts ||= tileChoices(q)) : opts;
      body = `<div class="options ${q.type === 'ox' ? 'ox' : ''} dl-options">${choices.map((o, i) => {
        const isAns = q.type === 'short' ? o === label(q) : o === q.answer;
        const cls = r ? (isAns ? 'correct' : S.pick === o ? 'wrong' : '') : S.pick === o ? 'picked' : '';
        return `<button class="option ${cls}" data-l="pick" data-li="${i}" ${r ? 'disabled' : ''}>${q.type !== 'ox' ? `<span class="number">${i + 1}</span>` : ''}<span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    }
    render(`${head()}${st.retry ? '<p class="dl-retry">↻ 아까 틀린 문제예요</p>' : ''}<section class="dl-card"><small>${esc(q.chapter || '')} · ${typeLabel}${q.level ? ` · ${'⭐'.repeat(q.level)}` : ''}${q.bonus ? ' · 교재' : ''}</small><h1 class="dl-q">${esc(q.question)}</h1>${body}</section>
${r ? sheet(q, r) : `<div class="dl-actions"><button class="primary full" data-l="check" ${canCheck(q) ? '' : 'disabled'}>확인</button></div>`}`);
    if (q.type === 'short' && !S.tiles && !r) setTimeout(() => main.querySelector('#dl-input')?.focus(), 30);
  }
  function tileChoices(q) {
    const pool = bank.filter(x => x.type === 'short' && x.id !== q.id && label(x) !== label(q));
    const same = shuffle(pool.filter(x => x.ch === q.ch)), other = shuffle(pool.filter(x => x.ch !== q.ch));
    return shuffle([label(q), ...[...same, ...other].slice(0, 3).map(label)]);
  }
  const canCheck = q => (q.type === 'short' && !S.tiles ? !!S.input.trim() : S.pick != null);
  function sheet(q, r) {
    const ans = q.type === 'short' ? q.answer : q.answer;
    return `<div class="dl-sheet ${r.ok ? 'ok' : 'bad'}" role="status"><div class="dl-sheet-in"><h2>${r.ok ? ['정답이에요! 🎉', '완벽해요! ✨', '좋아요! 👏', '맞았어요! 💪'][S.i % 4] : '아쉬워요 😢'}</h2>${r.ok && S.combo >= 3 ? `<p class="dl-combo">🔥 ${S.combo} 연속 정답!</p>` : ''}${!r.ok || q.type === 'short' ? `<p class="dl-ans">정답 · ${esc(ans)}</p>` : ''}${r.typed && !r.ok ? `<p class="dl-mine">내 답 · ${esc(r.typed)}</p>` : ''}<p class="dl-exp">${esc(q.type === 'mc' ? remap(q.explanation, q.options, S.opts[q.id]) : q.explanation)}</p><p class="source">${esc(q.source || '')}${q.pdf ? ` · <a href="${esc(q.pdf)}" target="_blank" rel="noopener">교안 그 쪽 열기 ↗</a>` : ''}</p>
<div class="dl-actions">${r.typed && !r.ok ? '<button class="secondary" data-l="override">내 답도 맞아요</button>' : ''}<button class="secondary" data-l="speak">🔊</button><button class="primary" data-l="next">계속 →</button></div></div></div>`;
  }
  function check() {
    const st = cur(), q = byId(st.id);
    if (S.result || !canCheck(q)) return;
    let ok, typed = null;
    if (q.type === 'short' && !S.tiles) {
      typed = S.input.trim();
      const n = normalize(typed);
      ok = [q.answer, ...(q.aliases || [])].some(a => normalize(a) === n || normalize(String(a).replace(/\(.*?\)/g, '')) === n);
    } else ok = q.type === 'short' ? S.pick === label(q) : S.pick === q.answer;
    grade(ok, typed);
  }
  function grade(ok, typed = null) {
    const st = cur(), q = byId(st.id);
    S.result = { ok, typed };
    if (ok) {
      S.combo++;
      let xp = st.retry ? 5 : 10;
      if (S.tiles && q.type === 'short') xp = Math.ceil(xp / 2);
      if (!st.retry && S.combo >= 3) xp += 5;
      if (!st.retry) S.first++;
      S.xp += xp; gainXp(xp);
      delete L.wrong[q.id];
    } else {
      S.combo = 0; S.mistakes++; S.hearts = Math.max(0, S.hearts - 1);
      L.wrong[q.id] = Date.now();
      if ((st.retry || 0) < 2) { S.steps.push({ kind: 'q', id: q.id, retry: (st.retry || 0) + 1 }); S.result.pushed = true; }
    }
    save(); ctx.sound(ok); step();
  }
  function override() {
    if (!S.result || S.result.ok) return;
    if (S.result.pushed) S.steps.pop(); // 다시 나오기로 한 문제 취소
    S.hearts = Math.min(5, S.hearts + 1); S.mistakes--; S.result = null;
    grade(true, S.input);
    ctx.toast('맞은 걸로 기록했어요.');
  }
  function next() {
    if (cur()?.kind === 'q' && !S.result) return;
    if (S.hearts <= 0) { fail(); return; }
    S.i++; S.pick = null; S.input = ''; S.tiles = false; S.tileOpts = null; S.result = null; step();
  }
  function fail() {
    hush();
    render(`<section class="dl-card dl-end"><div class="dl-big">💔</div><h1>하트를 다 썼어요</h1><p class="muted">괜찮아요. 방금 틀린 문제는 오답 복습에 모였어요.<br>개념 카드부터 다시 보면 금방 깨요.</p><p class="muted">이번 레슨 +${S.xp} XP</p></section><div class="dl-actions"><button class="secondary" data-l="path">경로로</button><button class="primary" data-l="again">다시 도전</button></div>`);
  }
  function complete() {
    hush();
    const acc = S.firstTotal ? Math.round(S.first / S.firstTotal * 100) : 100, perfect = S.mistakes === 0;
    const bonus = (S.mode === 'review' ? 0 : 10) + (perfect ? 10 : 0);
    S.xp += bonus; gainXp(bonus);
    const key = S.mode === 'boss' ? `U${S.id}` : S.mode === 'lesson' ? S.id : null;
    if (key) { const prev = L.done[key]; L.done[key] = { best: Math.max(acc, prev?.best || 0), perfect: perfect || !!prev?.perfect, at: Date.now() }; }
    const newDay = bumpStreak(); save();
    const sec = Math.round((Date.now() - S.started) / 1000);
    ctx.sound(true);
    if (perfect || acc >= 80) confetti();
    render(`<section class="dl-card dl-end"><div class="dl-big">${perfect ? '👑' : '🎉'}</div><h1>${S.mode === 'boss' ? '단원 총복습 클리어!' : S.mode === 'review' ? '오답 복습 끝!' : '레슨 완료!'}</h1><p class="muted">${esc(S.title)}</p>
<div class="dl-tiles"><div class="t1"><small>획득 XP</small><b>+${S.xp}</b></div><div class="t2"><small>첫 시도 정확도</small><b>${acc}%</b></div><div class="t3"><small>걸린 시간</small><b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b></div></div>
${newDay ? `<p class="dl-streak">🔥 연속 학습 ${L.streak.n}일째!</p>` : ''}${perfect ? '<p class="dl-streak">실수 없이 통과 · 보너스 +10 XP</p>' : ''}</section>
<div class="dl-actions"><button class="secondary" data-l="again">한 번 더</button><button class="primary" data-l="path">계속 →</button></div>`);
  }

  function confetti() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div'); c.className = 'dl-confetti';
    const cols = ['#c4f579', '#8fb9ff', '#ffd34d', '#ff9b9b', '#baa5ff'];
    for (let i = 0; i < 70; i++) {
      const e = document.createElement('i');
      e.style.left = `${Math.random() * 100}vw`; e.style.background = cols[i % cols.length];
      e.style.animationDuration = `${2 + Math.random() * 2.5}s`; e.style.animationDelay = `${Math.random() * .8}s`;
      c.appendChild(e);
    }
    document.body.appendChild(c); setTimeout(() => c.remove(), 6000);
  }

  // ───── 이벤트 ─────
  const findLesson = id => lessons.find(l => l.id === id);
  let lastStart = null;
  async function act(a, li) {
    if (a === 'exit') { hush(); active = false; S = null; ctx.home(); return; }
    if (a === 'path') { path(); return; }
    if (a === 'notes') { notes(li); return; }
    if (a === 'speak-note') { const l = findLesson(li); speak(`${l.title}. ${cText(l.concept).join('. ')}`); return; }
    if (a === 'lesson') {
      const l = findLesson(li), u = units.find(x => x.ch === l.ch), i = u.lessons.indexOf(l);
      if (!unlocked(u, i) && !await ctx.ask('이 레슨으로 건너뛸까요?', '앞 레슨을 아직 안 끝냈어요. 바로 풀어도 기록은 정상적으로 남아요.')) return;
      lastStart = () => startLesson(l); lastStart(); return;
    }
    if (a === 'boss') {
      const u = units.find(x => String(x.ch) === String(li));
      const ids = u.lessons.flatMap(l => l.qs), wrong = ids.filter(id => L.wrong[id]);
      const pick = [...shuffle(wrong).slice(0, 5), ...shuffle(ids.filter(id => !L.wrong[id]))].slice(0, 10);
      lastStart = () => begin({ mode: 'boss', id: u.ch, title: `${u.name} 총복습`, steps: shuffle(pick).map(id => ({ kind: 'q', id })), hearts: 3 });
      lastStart(); return;
    }
    if (a === 'review') {
      const ids = Object.keys(L.wrong).filter(byId).sort((x, y) => L.wrong[x] - L.wrong[y]).slice(0, 10);
      if (!ids.length) { ctx.toast('복습할 오답이 없어요!'); return; }
      lastStart = () => begin({ mode: 'review', id: 'review', title: '오답 복습', steps: shuffle(ids).map(id => ({ kind: 'q', id })), hearts: 5 });
      lastStart(); return;
    }
    if (a === 'again') { if (S?.mode === 'review') act('review'); else lastStart?.(); return; }
    if (!S) return;
    if (a === 'quit') { if (await ctx.ask('레슨을 그만할까요?', '지금까지 얻은 XP와 오답 기록은 남아요.')) path(); return; }
    if (a === 'speak') { const st = cur(); if (st.kind === 'concept') speak(`${st.title}. ${cText(st.lines).join('. ')}`); else { const q = byId(st.id); speak(S.result ? `정답, ${q.answer}. ${q.type === 'mc' ? remap(q.explanation, q.options, S.opts[q.id]) : q.explanation}` : q.question); } return; }
    if (a === 'next') { next(); return; }
    if (a === 'check') { check(); return; }
    if (a === 'override') { override(); return; }
    if (a === 'tiles') { S.tiles = true; S.pick = null; step(); return; }
    if (a === 'pick' && !S.result) {
      const q = byId(cur().id), choices = q.type === 'short' ? S.tileOpts : S.opts[q.id];
      S.pick = choices[Number(li)]; step();
    }
  }
  main.addEventListener('click', e => {
    if (!isActive()) return;
    const b = e.target.closest('[data-l]');
    if (!b || b.disabled) return;
    act(b.dataset.l, b.dataset.li);
  });
  main.addEventListener('input', e => {
    if (!isActive() || e.target.id !== 'dl-input' || !S) return;
    S.input = e.target.value;
    const btn = main.querySelector('[data-l="check"]'); if (btn) btn.disabled = !S.input.trim();
  });
  document.addEventListener('keydown', e => {
    if (!isActive() || !S || document.querySelector('dialog[open]') || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const st = cur(); if (!st) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (st.kind === 'concept' || S.result) next(); else check();
      return;
    }
    if (e.target.matches('input')) return;
    if (st.kind !== 'q' || S.result) return;
    const q = byId(st.id);
    if (q.type === 'short' && !S.tiles) return;
    const choices = q.type === 'short' ? S.tileOpts : S.opts[q.id];
    let i = /^[1-4]$/.test(e.key) ? Number(e.key) - 1 : -1;
    if (q.type === 'ox') { if (e.key.toLowerCase() === 'o') i = 0; if (e.key.toLowerCase() === 'x') i = 1; }
    if (i >= 0 && i < choices.length) { e.preventDefault(); S.pick = choices[i]; step(); }
  });

  return {
    open: path,
    summary: () => ({ done: lessons.filter(l => L.done[l.id]).length, total: lessons.length, streak: streakN(), today: dailyXp() })
  };
}
