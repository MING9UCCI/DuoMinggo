// 메인 화면: 과목 선택. 새 과목은 SUBJECTS에 한 줄 추가하면 됩니다.
const SUBJECTS = [
  { path: './ai/', key: 'ai-final-quest-v1', title: '인공지능', en: 'AI FINAL QUEST', glyph: '✦', accent: '#baa5ff', total: 131, desc: 'Chapter 7·8·10~17 · 퍼셉트론 → LSTM · 계산형 응용 문제' },
  { path: './genai/', key: 'genai-final-quest-v1', title: '생성형AI의 활용전략', en: 'GEN-AI FINAL QUEST', glyph: '✺', accent: '#c4f579', total: 100, desc: '제5·6·7장 · 모의문제 75 + 교재 보너스 25',
    extra: { href: 'https://adminmrobo.github.io/Gen_AI_Hannam_univ/final/', label: '교수님 기말 시뮬레이션 ↗' } },
  { path: './semi/', key: 'semi-final-quest-v1', title: '반도체와 생성형 AI 디자인', en: 'SEMI FINAL QUEST', glyph: '◆', accent: '#8fb9ff', total: 100, desc: '9~14주차 · 사운드 · 반도체 · 영상 · 멀티모달 · 저작권' },
  { path: './db/', key: 'db-final-quest-v1', title: '데이터베이스', en: 'DB FINAL QUEST', glyph: '▦', accent: '#ffd988', total: 100, desc: '7~11장 · 정규화 · E-R 모델 · B-트리·해싱 · 회복 · 병행제어' },
  { path: './se/', key: 'se-final-quest-v1', title: '소프트웨어공학', en: 'SE FINAL QUEST', glyph: '⬡', accent: '#7fe0c4', total: 110, desc: '6~15장 학습활동 110문제 · 요구사항 · 모델링 · UML · 설계 · 디자인 패턴' }
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } };
function dday(at) {
  const diff = new Date(at) - new Date();
  if (diff < -3600e3 * 3) return { text: '시험 종료', over: true, diff };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(at); day.setHours(0, 0, 0, 0);
  const d = Math.round((day - today) / 864e5);
  return { text: d <= 0 ? (diff > 0 ? `D-DAY · ${new Date(at).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}` : '시험 중') : `D-${d}`, over: false, diff };
}

async function load() {
  const rows = await Promise.all(SUBJECTS.map(async s => {
    let exam = null;
    try { exam = (await import(`${s.path}study.js`)).EXAM; } catch { /* 없으면 일정 생략 */ }
    const data = read(s.key) || {}, learn = read(`${s.key}-learn`) || {};
    const lessons = Object.keys(learn.done || {}).filter(k => k.startsWith('L')).length;
    return { ...s, exam, dd: exam?.at ? dday(exam.at) : null, xp: data.xp || 0, solved: (data.solved || []).length, wrong: Object.keys(data.wrong || {}).length, lessons };
  }));
  rows.sort((a, b) => (a.dd?.over ? 1 : 0) - (b.dd?.over ? 1 : 0) || (a.dd?.diff ?? 9e15) - (b.dd?.diff ?? 9e15));
  const next = rows.find(r => r.dd && !r.dd.over);
  const totalXp = rows.reduce((n, r) => n + r.xp, 0);
  document.getElementById('level').textContent = `LV. ${String(Math.floor(totalXp / 100) + 1).padStart(2, '0')}`;
  document.getElementById('main').innerHTML = `<section class="hero solo"><div><div class="eyebrow">FINAL EXAM SEASON</div><h1>어떤 과목부터<br><em>공부할까요?</em></h1><p>${next ? `가장 가까운 시험 · <b>${esc(next.title)}</b> ${esc(next.exam.label)} (${esc(next.dd.text)})` : '예정된 시험이 없어요.'}<br>과목마다 학습 경로 · 문제은행 · 플래시카드 · 치트시트가 있어요.</p></div></section>
<div class="stats-strip"><div><small>전체 경험치</small><b>${totalXp}<span>XP</span></b></div><div><small>푼 문제</small><b>${rows.reduce((n, r) => n + r.solved, 0)}<span>문제</span></b></div><div><small>완료 레슨</small><b>${rows.reduce((n, r) => n + r.lessons, 0)}<span>개</span></b></div></div>
<div class="section-label"><h2>과목 선택</h2><span>SUBJECTS</span></div>
<div class="worlds hub-worlds">${rows.map(r => `<div class="world-card hub-card ${r.dd?.over ? 'hub-over' : ''}" style="--accent:${r.accent}">
<a class="hub-main" href="${esc(r.path)}" aria-label="${esc(r.title)} 들어가기"><div class="world-top"><span>${esc(r.en)}</span><span class="hub-dday">${esc(r.dd?.text || '')}</span></div><div class="pixel-icon glyph" aria-hidden="true">${r.glyph}</div><h3>${esc(r.title)}</h3><p>${esc(r.desc)}${r.exam ? `<br>시험 ${esc(r.exam.label)}` : ''}</p><div class="mini-bar"><i style="width:${Math.min(100, Math.round(r.solved / r.total * 100))}%"></i></div><div class="card-foot"><span>${r.xp} XP · 정복 ${r.solved}/${r.total} · 레슨 ${r.lessons} · 오답 ${r.wrong}</span><span class="arrow">↗</span></div></a>
${r.extra ? `<a class="hub-extra" href="${esc(r.extra.href)}" target="_blank" rel="noopener">${esc(r.extra.label)}</a>` : ''}</div>`).join('')}</div>
<details class="notice"><summary>안내</summary><p>강의자료를 바탕으로 직접 구성한 연습 사이트입니다. 실제 시험 문항·범위를 보장하지 않습니다. 기록은 과목별로 이 기기의 브라우저에만 저장됩니다.</p></details>`;
}
load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
