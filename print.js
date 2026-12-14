// 문제지 / 해설지 인쇄 (브라우저 인쇄 → "PDF로 저장"). 문제지 맨 끝에 빠른 정답표가 붙습니다.
const C = '①②③④';
const strip = s => String(s ?? '').replace(/<[^>]+>/g, '');

export function printBank({ bank, chapters, title, chapter = 'all', withAnswers = false, esc }) {
  const qs = bank.filter(q => chapter === 'all' || String(q.ch) === String(chapter));
  if (!qs.length) return false;
  const groups = chapters.map(c => ({ ...c, qs: qs.filter(q => q.ch === c.ch) })).filter(g => g.qs.length);
  let n = 0;
  const keys = [];
  const body = groups.map(g => `<section><h2>${esc(g.name)}</h2>${g.qs.map(q => {
    n++;
    const ans = q.type === 'mc' ? `${C[q.options.indexOf(q.answer)]} ${q.answer}` : q.type === 'short' ? String(q.answer).split(' / ')[0] : q.answer;
    keys.push([n, q.type === 'mc' ? C[q.options.indexOf(q.answer)] : q.type === 'ox' ? q.answer : String(q.answer).split(' / ')[0]]);
    return `<article><p class="pq"><b>${n}.</b> ${esc(strip(q.question))}${q.type === 'ox' ? ' ( O / X )' : ''}</p>${q.type === 'mc' ? `<ol>${q.options.map(o => `<li>${esc(o)}</li>`).join('')}</ol>` : q.type === 'short' && !withAnswers ? '<p class="line">답: ______________________</p>' : ''}${withAnswers ? `<p class="pa">정답 · ${esc(ans)}</p><p class="pe">${esc(strip(q.explanation))}</p>${q.source ? `<p class="ps">${esc(q.source)}</p>` : ''}` : ''}</article>`;
  }).join('')}</section>`).join('');
  const keyTable = withAnswers ? '' : `<section class="keys"><h2>빠른 정답표</h2><div>${keys.map(([i, a]) => `<span><b>${i}</b> ${esc(a)}</span>`).join('')}</div></section>`;
  const root = document.createElement('div');
  root.id = 'print-root';
  root.innerHTML = `<header><h1>${esc(title)}</h1><p>${withAnswers ? '문제 · 정답 · 해설' : '문제지'} · ${n}문항 · 보기 순서는 원본 기준</p></header>${body}${keyTable}`;
  document.getElementById('print-root')?.remove();
  document.body.appendChild(root);
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); root.remove(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
  return true;
}
