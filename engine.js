export function shuffle(values,random=Math.random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function normalize(value){return String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');}
export function makeQueue(questions,count,random=Math.random){return shuffle(questions,random).slice(0,count==='all'?questions.length:Math.min(count,questions.length)).map(q=>({id:q.id,options:q.type==='mc'?shuffle(q.options,random):[...q.options]}));}
export function gradeChoice(question,selected){return selected===question.answer;}
// 보기를 섞은 뒤 해설 속 ①②③④ 번호를 화면 순서에 맞게 바꾼다 (조사 은/는·이/가도 함께 맞춤).
export function remapNumbers(text, original, shown) {
  const C = '①②③④';
  if (!text || !Array.isArray(original) || !Array.isArray(shown) || original.length !== shown.length) return text;
  const out = String(text).replace(/[①②③④]/g, c => { const k = C.indexOf(c), j = shown.indexOf(original[k]); return j >= 0 ? C[j] : c; });
  return out.replace(/([①②③④])(은|는|이|가)(?=\s|[,.·]|$)/g, (m, c, p) => {
    const batchim = c === '①' || c === '③'; // 일·삼은 받침 있음
    return c + (p === '은' || p === '는' ? (batchim ? '은' : '는') : (batchim ? '이' : '가'));
  });
}
