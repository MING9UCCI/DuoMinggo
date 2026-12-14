// 계산형 문제 생성기. 같은 유형을 숫자만 바꿔 다시 낼 때 사용합니다.
// 각 생성기는 {question, answer, options(정답 포함 4개), explanation} 을 돌려줍니다.

export function hashSeed(text) {
  let h = 2166136261;
  for (const c of String(text)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function kit(random) {
  const int = (a, b) => a + Math.floor(random() * (b - a + 1));
  const pick = arr => arr[Math.floor(random() * arr.length)];
  return { int, pick };
}
const num = (x, d = 4) => {
  const v = Number(x.toFixed(d));
  return (Object.is(v, -0) ? '0' : String(v)).replace('-', '−');
};
const sg = x => (x < 0 ? `(${num(x)})` : num(x));
function choices(answer, wrongs, ansNum = null, step = 1, d = 2) {
  const seen = new Set([answer]);
  const out = [answer];
  for (const w of wrongs) if (w != null && !seen.has(w) && out.length < 4) { seen.add(w); out.push(w); }
  for (let k = 0; out.length < 4 && k < 60; k++) {
    if (ansNum == null) break;
    const w = num(ansNum + (k % 2 ? -1 : 1) * Math.ceil((k + 1) / 2) * step, d);
    if (!seen.has(w)) { seen.add(w); out.push(w); }
  }
  return out;
}
const pt = (a, b) => `(${num(a)}, ${num(b)})`;

export const GEN = {
  perceptronZ({ int, pick }) {
    const w = [int(1, 5), pick([-3, -2, -1, 1, 2, 3, 4])], x = [int(1, 6), int(1, 6)];
    const s = w[0] * x[0] + w[1] * x[1];
    let b = int(-12, 4);
    if (s + b === 0) b -= 1;
    const z = s + b;
    return {
      question: `퍼셉트론의 가중치 w=(${num(w[0])}, ${num(w[1])}), 입력 x=(${x[0]}, ${x[1]}), 편향 b=${num(b)}일 때 z = w₁x₁ + w₂x₂ + b 의 값은?`,
      answer: num(z),
      options: choices(num(z), [num(s), num(s - b), num(s + 2 * b)], z, 2, 0),
      explanation: `z = ${w[0]}×${x[0]} + ${sg(w[1])}×${x[1]} + ${sg(b)} = ${num(z)}. z>0이면 계단함수 출력 1, 아니면 0이므로 이 경우 출력은 ${z > 0 ? 1 : 0}입니다. 편향을 빼먹거나 부호를 틀리지 않게 주의하세요.`
    };
  },
  perceptronUpdate({ int, pick }) {
    const w = int(-5, 5) / 10, x = int(1, 5), eta = pick([0.1, 0.2, 0.5]);
    const y = pick([0, 1]), yh = 1 - y, d = y - yh;
    const nw = w + eta * d * x;
    return {
      question: `퍼셉트론이 정답 y=${y}인 샘플을 ŷ=${yh}로 잘못 분류했다. η=${eta}, 입력 xᵢ=${x}, 현재 wᵢ=${num(w)}일 때, 학습 규칙 wᵢ ← wᵢ + η(y−ŷ)xᵢ 로 갱신된 wᵢ는?`,
      answer: num(nw, 3),
      options: choices(num(nw, 3), [num(w - eta * d * x, 3), num(w + d * x, 3), num(w + eta * x, 3)], nw, 0.1, 3),
      explanation: `y−ŷ = ${y}−${yh} = ${num(d)}. wᵢ ← ${num(w)} + ${eta}×(${num(d)})×${x} = ${num(nw, 3)}. 부호(y−ŷ)와 학습률 η를 모두 곱해야 합니다.`
    };
  },
  mse({ int, pick }) {
    const k = int(0, 2);
    const yk = int(4, 8) / 10, rest = Math.round((1 - yk) * 10);
    const o1 = int(0, rest) / 10, o2 = (rest - Math.round(o1 * 10)) / 10;
    const y = [0, 0, 0], t = [0, 0, 0];
    const others = [o1, o2];
    let oi = 0;
    for (let i = 0; i < 3; i++) y[i] = i === k ? yk : others[oi++];
    t[k] = 1;
    const sq = y.map((v, i) => (v - t[i]) ** 2);
    const S = sq.reduce((a, b) => a + b, 0), E = S / 3;
    return {
      question: `출력 y=(${y.map(v => num(v)).join(', ')}), 정답 t=(${t.join(', ')})일 때 평균 제곱 오차 E = (1/n)Σ(yᵢ−tᵢ)² 은? (n=3, 소수 넷째 자리까지)`,
      answer: num(E),
      options: choices(num(E), [num(S), num(y.reduce((a, v, i) => a + Math.abs(v - t[i]), 0) / 3), num(S / 2)], E, 0.01, 4),
      explanation: `각 원소의 제곱 오차는 ${sq.map(v => num(v)).join(', ')}. 합 ${num(S)}을 n=3으로 나누면 ${num(E)}. 합만 구하거나 제곱을 빼먹지 않도록 주의하세요.`
    };
  },
  gdStep({ pick }) {
    const nz = [-5, -4, -3, -2, 2, 3, 4, 5];
    const a = pick(nz), b = pick(nz), eta = pick([0.1, 0.2, 0.25]);
    const f = 1 - 2 * eta;
    const ans = pt(a * f, b * f);
    return {
      question: `f(x₀, x₁) = x₀² + x₁² 에서 경사하강법 한 번을 수행한다. 시작점 (${num(a)}, ${num(b)}), 학습률 η=${eta}일 때 갱신된 점은?`,
      answer: ans,
      options: choices(ans, [pt(a * (1 - eta), b * (1 - eta)), pt(a * (1 + 2 * eta), b * (1 + 2 * eta)), pt(-a, -b), pt(a - 2 * eta, b - 2 * eta)]),
      explanation: `기울기는 (2x₀, 2x₁)=(${num(2 * a)}, ${num(2 * b)}). 새 점 = (${num(a)} − ${eta}×${sg(2 * a)}, ${num(b)} − ${eta}×${sg(2 * b)}) = ${ans}. 원점 쪽으로 (1−2η)=${num(f)}배씩 줄어듭니다.`
    };
  },
  params({ int }) {
    const n0 = int(2, 10), n1 = int(3, 12), n2 = int(2, 6);
    const ans = n0 * n1 + n1 + n1 * n2 + n2;
    return {
      question: `입력 ${n0}개 → 은닉 ${n1}개 → 출력 ${n2}개로 구성된 완전연결 신경망(각 층에 편향 포함)의 전체 매개변수(가중치+편향) 개수는?`,
      answer: String(ans),
      options: choices(String(ans), [String(n0 * n1 + n1 * n2), String(n0 * n1 + n1 * n2 + n1), String(n0 * n1 * n2)], ans, 3, 0),
      explanation: `W1: ${n0}×${n1}=${n0 * n1}, b1: ${n1}, W2: ${n1}×${n2}=${n1 * n2}, b2: ${n2}. 합 = ${ans}.`
    };
  },
  cee({ pick }) {
    const y = pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8]);
    const ans = -Math.log(y);
    return {
      question: `정답 레이블이 one-hot이고 정답 클래스에 해당하는 소프트맥스 출력이 y=${y}일 때, 교차 엔트로피 오차 E = −Σ tₖ ln yₖ 의 값은? (자연로그, 소수 둘째 자리)`,
      answer: num(ans, 2),
      options: choices(num(ans, 2), [num(Math.log(y), 2), num(-Math.log(1 - y), 2), num(-Math.log10(y), 2), num(y, 2)], ans, 0.3, 2),
      explanation: `one-hot이면 정답 위치의 항만 남아 E = −ln(${y}) = ${num(ans, 2)}. 확률이 낮을수록 오차가 커집니다.`
    };
  },
  apple({ pick }) {
    const p = pick([80, 100, 120, 150, 200]), n = pick([2, 3, 4, 5]), t = pick([1.1, 1.08, 1.05, 1.2]);
    const what = pick(['p', 'n', 't']);
    const label = { p: '사과 한 개의 가격 p', n: '사과 개수 n', t: '소비세 t' }[what];
    const ans = { p: n * t, n: p * t, t: p * n }[what];
    const wrongs = [n * t, p * t, p * n, p * n * t].filter(v => Math.abs(v - ans) > 1e-9);
    return {
      question: `사과 ${n}개를 개당 ${p}원에 사고 소비세 ${t}배를 곱해 지불한다. 지불 금액 L = p × n × t 일 때, ${label}에 대한 미분 ∂L/∂${what} 의 값은?`,
      answer: num(ans, 3),
      options: choices(num(ans, 3), wrongs.map(v => num(v, 3)), ans, Math.max(1, Math.round(ans / 10)), 3),
      explanation: `곱셈 노드의 역전파는 "자기 자신을 뺀 나머지 입력의 곱"입니다. ∂L/∂${what} = ${{ p: `n×t = ${n}×${t}`, n: `p×t = ${p}×${t}`, t: `p×n = ${p}×${n}` }[what]} = ${num(ans, 3)}.`
    };
  },
  sigmoidBack({ pick }) {
    const y = pick([0.5, 0.2, 0.8, 0.1, 0.9, 0.25, 0.75]), dout = pick([1, 2, 3, 4, -1, -2]);
    const ans = dout * y * (1 - y);
    return {
      question: `시그모이드 계층의 순전파 출력이 y=${y}이다. 위쪽에서 흘러온 미분값이 ${dout}일 때, 역전파 출력 dout·y(1−y) 는?`,
      answer: num(ans),
      options: choices(num(ans), [num(dout * y), num(dout * (1 - y)), num(dout * y * y)], ans, 0.1, 4),
      explanation: `${dout}×${y}×(1−${y}) = ${num(ans)}. 시그모이드의 국소 미분은 y(1−y)이며, 순전파 출력 y만 저장해 두면 계산할 수 있습니다.`
    };
  },
  reluBack({ int, pick }) {
    const nz = () => { let v = 0; while (v === 0) v = int(-4, 4); return v; };
    let x = [nz(), nz()];
    if (x[0] > 0 && x[1] > 0) x[1] = -x[1];
    if (x[0] < 0 && x[1] < 0) x[0] = -x[0];
    if (pick([true, false])) x = [x[1], x[0]];
    const d = [int(1, 5), int(1, 5)];
    const out = x.map((v, i) => (v > 0 ? d[i] : 0));
    const f = o => `(${o[0]}, ${o[1]})`;
    const ans = f(out);
    return {
      question: `ReLU 계층의 순전파 입력이 x=(${num(x[0])}, ${num(x[1])})였고, 위에서 온 미분값이 dout=(${d[0]}, ${d[1]})이다. 역전파 출력은?`,
      answer: ans,
      options: choices(ans, [f(d), f([0, 0]), f([d[0], 0]), f([0, d[1]])]),
      explanation: `ReLU 역전파는 순전파 때 입력이 0보다 컸던 위치(마스크=True)만 dout을 통과시키고, 0 이하였던 위치는 0으로 막습니다. x=(${num(x[0])}, ${num(x[1])}) → 출력 ${ans}.`
    };
  },
  affineShape({ pick }) {
    let N, a, b;
    do { N = pick([2, 4, 8, 10]); a = pick([3, 5, 6, 7]); b = pick([2, 4, 9, 11]); } while (N === a || N === b || a === b);
    const target = pick(['dW', 'dX', 'dY']);
    const shp = { dW: `${a}×${b}`, dX: `${N}×${a}`, dY: `${N}×${b}` }[target];
    const formula = { dW: 'dW = Xᵀ·dY', dX: 'dX = dY·Wᵀ', dY: 'dY (출력 Y와 같은 모양)' }[target];
    return {
      question: `Affine 계층에서 입력 X의 모양이 ${N}×${a}, 가중치 W의 모양이 ${a}×${b}이다. 역전파에서 ${formula} 의 모양은?`,
      answer: shp,
      options: choices(shp, [`${N}×${a}`, `${a}×${b}`, `${N}×${b}`, `${b}×${a}`]),
      explanation: `Y = XW 이므로 Y는 ${N}×${b}. ${target==='dW'?`dW는 W와 같은 ${a}×${b}`:target==='dX'?`dX는 X와 같은 ${N}×${a}`:`dY는 Y와 같은 ${N}×${b}`}입니다. "미분값의 모양은 원래 값과 같다"를 기억하세요.`
    };
  },
  softmaxBack({ int, pick }) {
    const N = pick([2, 4, 5, 10]), y = int(5, 9) / 10;
    const ans = (y - 1) / N;
    return {
      question: `Softmax-with-Loss 계층의 역전파는 (y − t) / 배치 크기이다. 배치 크기 ${N}, 정답 뉴런의 출력 y=${y}, 정답 레이블 t=1 일 때 이 뉴런으로 전해지는 값은?`,
      answer: num(ans),
      options: choices(num(ans), [num(y - 1), num(y / N), num((1 - y) / N)], ans, 0.02, 4),
      explanation: `(${y} − 1) ÷ ${N} = ${num(ans)}. 배치로 학습할 때는 한 샘플의 오차를 배치 크기로 나눠 평균 기울기로 만듭니다.`
    };
  },
  momentum({ pick }) {
    const W = pick([1, 2, -1, 3]), v0 = pick([0, 0.5, -0.5, 1]), g = pick([2, 4, 5, -3, 10]), eta = pick([0.01, 0.05, 0.1]);
    const v1 = 0.9 * v0 - eta * g, W1 = W + v1;
    return {
      question: `모멘텀(α=0.9)에서 현재 속도 v=${v0}, 기울기 ∂L/∂W=${g}, 학습률 η=${eta}, 현재 W=${num(W)}이다. v ← αv − η∂L/∂W, W ← W + v 로 갱신한 W는?`,
      answer: num(W1, 3),
      options: choices(num(W1, 3), [num(W - eta * g, 3), num(W + 0.9 * v0 + eta * g, 3), num(W + v0 - eta * g, 3)], W1, 0.1, 3),
      explanation: `v = 0.9×${v0} − ${eta}×${g} = ${num(v1, 3)}. W = ${W} + ${num(v1, 3)} = ${num(W1, 3)}. 이전 속도의 관성(αv)이 더해지는 점이 SGD와 다릅니다.`
    };
  },
  adagrad({ pick }) {
    const [h0, g, rt] = pick([[0, 3, 3], [0, 4, 4], [0, 5, 5], [16, 3, 5], [9, 4, 5], [144, 5, 13], [25, 12, 13]]);
    const W = pick([1, 2, 3, 5]), eta = pick([0.1, 0.5, 1]);
    const h = h0 + g * g, W1 = W - eta * g / rt;
    return {
      question: `AdaGrad에서 지금까지의 h=${h0}, 현재 기울기 ∂L/∂W=${g}, 학습률 η=${eta}, 현재 W=${W}이다. h ← h + g⊙g, W ← W − η(1/√h)·g 로 갱신한 W는? (1e-7은 무시)`,
      answer: num(W1, 3),
      options: choices(num(W1, 3), [num(W - eta * g / h, 3), num(W - eta * g, 3), num(W - eta, 3)], W1, 0.1, 3),
      explanation: `h = ${h0} + ${g}² = ${h}, √h = ${rt}. W = ${W} − ${eta}×${g}/${rt} = ${num(W1, 3)}. 기울기가 큰 방향일수록 h가 커져 학습률이 작아집니다.`
    };
  },
  weightDecay({ pick }) {
    const lam = pick([0.01, 0.1, 0.05, 0.001]), W = pick([2, 5, -4, 10, 3]);
    const ans = lam * W;
    return {
      question: `L2 가중치 감소는 손실에 (1/2)λW² 을 더한다. λ=${lam}, W=${num(W)}일 때 기울기에 추가되는 값은?`,
      answer: num(ans),
      options: choices(num(ans), [num(0.5 * lam * W * W), num(lam * W * W), num(2 * lam * W)], ans, 0.1, 4),
      explanation: `(1/2)λW²을 W로 미분하면 λW. ${lam}×${sg(W)} = ${num(ans)}. 큰 가중치일수록 더 크게 페널티를 받습니다.`
    };
  },
  initStd({ pick }) {
    const kind = pick(['xavier', 'he']);
    const n = kind === 'xavier' ? pick([4, 16, 25, 100, 400]) : pick([2, 8, 18, 32, 50, 200]);
    const xav = 1 / Math.sqrt(n), he = Math.sqrt(2 / n);
    const ans = kind === 'xavier' ? xav : he;
    return {
      question: `앞 층의 노드가 ${n}개일 때, ${kind === 'xavier' ? '시그모이드/tanh에 쓰는 Xavier' : 'ReLU에 쓰는 He'} 초깃값의 표준편차는? (소수 넷째 자리)`,
      answer: num(ans),
      options: choices(num(ans), [num(kind === 'xavier' ? he : xav), num(1 / n), num(2 / n)], ans, 0.05, 4),
      explanation: kind === 'xavier' ? `Xavier는 표준편차 1/√n = 1/√${n} = ${num(xav)}.` : `He는 표준편차 √(2/n) = √(2/${n}) = ${num(he)}. ReLU는 음수 영역을 0으로 만들어 절반을 잃으므로 Xavier의 √2배를 씁니다.`
    };
  },
  dropout({ pick }) {
    const r = pick([0.2, 0.3, 0.4, 0.5]), o = pick([10, 20, 50, 100]);
    const ans = o * (1 - r);
    return {
      question: `삭제 비율 ${r}인 드롭아웃 층이 있다. 테스트 때는 모든 뉴런을 사용하되 출력에 (1−삭제 비율)을 곱한다. 어떤 뉴런의 출력이 ${o}이면 곱한 뒤의 값은?`,
      answer: num(ans),
      options: choices(num(ans), [num(o * r), String(o), num(o * (1 + r))], ans, 5, 2),
      explanation: `${o}×(1−${r}) = ${num(ans)}. 훈련 때는 평균적으로 (1−${r})만 살아 있었으므로, 테스트 때 같은 크기로 맞추기 위해 곱합니다.`
    };
  },
  outSize({ int, pick }) {
    let H, FH, P, S;
    do { S = pick([1, 1, 2, 3]); FH = pick([2, 3, 4, 5]); P = pick([0, 1, 2]); H = int(5, 32); } while ((H + 2 * P - FH) % S !== 0 || H + 2 * P < FH);
    const ans = (H + 2 * P - FH) / S + 1;
    return {
      question: `입력 ${H}×${H}, 필터 ${FH}×${FH}, 패딩 ${P}, 스트라이드 ${S}인 합성곱의 출력 한 변의 크기는?`,
      answer: String(ans),
      options: choices(String(ans), [String((H - FH) / S + 1), String(ans - 1), String(ans + 1), String(H + 2 * P - FH + 1)], ans, 2, 0),
      explanation: `OH = (H + 2P − FH)/S + 1 = (${H} + ${2 * P} − ${FH})/${S} + 1 = ${ans}. 패딩(양쪽이므로 2P)과 마지막 +1을 빼먹기 쉽습니다.`
    };
  },
  conv({ int, pick }) {
    const X = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => int(0, 3)));
    const F = Array.from({ length: 2 }, () => Array.from({ length: 2 }, () => int(0, 2)));
    const out = [[0, 0], [0, 0]];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      let s = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += X[r + i][c + j] * F[i][j];
      out[r][c] = s;
    }
    const r = pick([0, 1]), c = pick([0, 1]);
    const ans = out[r][c];
    const others = [out[0][0], out[0][1], out[1][0], out[1][1]].filter((_, i) => i !== r * 2 + c);
    const rows = m => m.map(row => row.join(' ')).join('\n');
    return {
      question: `패딩 0, 스트라이드 1로 3×3 입력과 2×2 필터를 합성곱한다. 출력(2×2)의 ${r + 1}행 ${c + 1}열 값은?\n\n입력\n${rows(X)}\n\n필터\n${rows(F)}`,
      answer: String(ans),
      options: choices(String(ans), others.map(String), ans, 1, 0),
      explanation: `${r + 1}행 ${c + 1}열은 입력의 (${r + 1}~${r + 2}행, ${c + 1}~${c + 2}열) 창과 필터를 원소별로 곱해 모두 더한 값(FMA)입니다. 결과 ${ans}. 창을 한 칸 잘못 잡은 값이 오답 보기로 나옵니다.`
    };
  },
  convParams({ pick }) {
    const FN = pick([10, 16, 32, 64]), C = pick([1, 3, 16]), K = pick([3, 5]);
    const ans = FN * (C * K * K + 1);
    return {
      question: `입력 채널 ${C}개, ${K}×${K} 필터 ${FN}개를 쓰는 합성곱 계층(필터마다 편향 1개)의 학습 매개변수 개수는?`,
      answer: String(ans),
      options: choices(String(ans), [String(FN * C * K * K), String(C * K * K + 1), String(FN * K * K + FN)], ans, FN, 0),
      explanation: `필터 하나는 C×K×K = ${C * K * K}개 가중치 + 편향 1개. FN=${FN}이므로 ${FN}×${C * K * K + 1} = ${ans}. 필터의 채널 수는 입력 채널 수와 같다는 점이 핵심입니다.`
    };
  },
  im2col({ pick }) {
    const FN = pick([10, 16, 32]), C = pick([1, 3, 6]), K = pick([3, 5]);
    const ans = `(${FN}, ${C * K * K})`;
    return {
      question: `필터의 모양이 (FN, C, FH, FW) = (${FN}, ${C}, ${K}, ${K})이다. im2col 방식 구현에서 필터를 reshape(FN, -1)로 펼치면 모양은?`,
      answer: ans,
      options: choices(ans, [`(${C * K * K}, ${FN})`, `(${FN}, ${K * K})`, `(${FN * C}, ${K * K})`, `(${FN}, ${C * K * K + 1})`, `(${FN * K * K}, ${C})`]),
      explanation: `각 필터를 C×FH×FW = ${C}×${K}×${K} = ${C * K * K}개의 한 줄로 펼치고, 필터 ${FN}개를 행으로 쌓으므로 ${ans}. (-1)은 나머지를 자동 계산하라는 뜻입니다.`
    };
  },
  poolShape({ int, pick }) {
    const C = pick([1, 3, 16]), p = pick([2, 3]), H = p * int(2, 10);
    const o = H / p;
    const ans = `(${C}, ${o}, ${o})`;
    return {
      question: `특징 맵의 모양이 (C, H, W) = (${C}, ${H}, ${H})이다. ${p}×${p} 최대 풀링(스트라이드 ${p})을 적용한 출력의 모양은?`,
      answer: ans,
      options: choices(ans, [`(${C}, ${H}, ${H})`, `(${C}, ${H - p + 1}, ${H - p + 1})`, `(${C * p * p}, ${o}, ${o})`]),
      explanation: `풀링은 채널 수를 바꾸지 않고 채널마다 독립적으로 높이·너비를 ${p}배 줄입니다. ${H}/${p} = ${o}. 풀링에는 학습 매개변수가 없습니다.`
    };
  },
  poolValue({ int, pick }) {
    const kind = pick(['max', 'avg']);
    let v = [int(0, 9), int(0, 9), int(0, 9), int(0, 9)];
    if (kind === 'avg') v[3] += (4 - (v.reduce((a, b) => a + b, 0) % 4)) % 4;
    const ans = kind === 'max' ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / 4;
    const sum = v.reduce((a, b) => a + b, 0);
    return {
      question: `2×2 풀링 영역의 값이 [[${v[0]}, ${v[1]}], [${v[2]}, ${v[3]}]]이다. ${kind === 'max' ? '최대 풀링' : '평균 풀링'}의 결과는?`,
      answer: num(ans, 2),
      options: choices(num(ans, 2), [kind === 'max' ? num(sum / 4, 2) : String(Math.max(...v)), String(sum), String(Math.min(...v))], ans, 1, 2),
      explanation: kind === 'max' ? `최대 풀링은 영역 안의 최댓값 ${Math.max(...v)}만 남깁니다.` : `평균 풀링은 (${v.join('+')})/4 = ${num(ans, 2)}. 최대 풀링과 헷갈리지 마세요.`
    };
  },
  cosine({ int, pick }) {
    const [a, b] = pick([[[3, 4], [4, 3]], [[1, 2], [2, 1]], [[1, 0], [0, 1]], [[3, 4], [6, 8]], [[1, 1], [1, -1]], [[3, 4], [-3, -4]], [[5, 12], [12, 5]], [[1, 2], [2, 4]], [[2, 1], [1, 3]]]);
    const k = pick([1, 1, 2, 3]);
    const a2 = a.map(v => v * k);
    const dot = a2[0] * b[0] + a2[1] * b[1], na = Math.hypot(...a2), nb = Math.hypot(...b);
    const cos = dot / (na * nb);
    return {
      question: `두 벡터 x=(${a2[0]}, ${a2[1]}), y=(${b[0]}, ${b[1]})의 코사인 유사도는? (소수 둘째 자리)`,
      answer: num(cos, 2),
      options: choices(num(cos, 2), [num(dot, 2), num(1 - cos, 2), num(dot / (na * na), 2), num(dot / 100, 2)], cos, 0.2, 2),
      explanation: `x·y = ${dot}, ‖x‖ = ${num(na, 3)}, ‖y‖ = ${num(nb, 3)}. 코사인 유사도 = x·y/(‖x‖‖y‖) = ${num(cos, 2)}. 범위는 −1~1이며 벡터의 길이를 키워도 값이 변하지 않습니다.`
    };
  },
  pmi({ int, pick }) {
    let N = 1000, a = 100, b = 50, c = 10, k = 1;
    for (let t = 0; t < 400; t++) {
      const n = pick([1000, 2000, 10000]), x = pick([100, 200, 500, 1000]), y = pick([50, 100, 200, 500]), kk = int(-1, 4);
      const cc = Math.pow(2, kk) * x * y / n;
      if (Number.isInteger(cc) && cc >= 1 && cc <= Math.min(x, y)) { N = n; a = x; b = y; c = cc; k = kk; break; }
    }
    return {
      question: `말뭉치의 전체 단어 수 N=${N}, C(x)=${a}, C(y)=${b}, 동시발생 횟수 C(x, y)=${c}일 때 PMI(x, y) = log₂( C(x,y)·N / (C(x)·C(y)) ) 의 값은?`,
      answer: String(k).replace('-', '−'),
      options: choices(String(k).replace('-', '−'), [String(k + 1).replace('-', '−'), String(k - 1).replace('-', '−'), String(Math.pow(2, k)), String(k + 2)], k, 1, 0),
      explanation: `C(x,y)·N/(C(x)C(y)) = ${c}×${N}/(${a}×${b}) = ${num(Math.pow(2, k))} = 2^${k}. 따라서 PMI = ${k}. 음수이면 PPMI에서는 0으로 처리합니다.`
    };
  },
  cbowHidden({ int }) {
    const v1 = [int(0, 6), int(0, 6)], v2 = [int(0, 6), int(0, 6)];
    const h = [(v1[0] + v2[0]) / 2, (v1[1] + v2[1]) / 2];
    const f = o => `(${num(o[0])}, ${num(o[1])})`;
    const ans = f(h);
    return {
      question: `CBOW에서 두 맥락 단어가 각각 Win을 통과해 얻은 벡터가 v₁=(${v1.join(', ')}), v₂=(${v2.join(', ')})이다. 은닉층 h는?`,
      answer: ans,
      options: choices(ans, [f([v1[0] + v2[0], v1[1] + v2[1]]), f([(v1[0] + v2[0]) / 4, (v1[1] + v2[1]) / 4]), f([(v1[0] - v2[0]) / 2, (v1[1] - v2[1]) / 2]), f([h[0] + 1, h[1]]), f([h[0], h[1] + 1]), f([h[0] + 2, h[1] + 1])]),
      explanation: `CBOW의 은닉층은 맥락 단어 벡터들의 평균입니다. ((${v1[0]}+${v2[0]})/2, (${v1[1]}+${v2[1]})/2) = ${ans}. 활성화 함수는 없습니다.`
    };
  },
  w2vParams({ pick }) {
    const V = pick([7, 10, 100, 1000, 10000]), H = pick([3, 5, 100, 300]);
    const ans = 2 * V * H;
    return {
      question: `어휘 수 V=${V}, 은닉층 크기 H=${H}인 CBOW에서 Win(V×H)과 Wout(H×V)의 원소 개수를 합하면?`,
      answer: String(ans),
      options: choices(String(ans), [String(V * H), String(V + H), String(2 * (V + H))], ans, V, 0),
      explanation: `Win ${V}×${H} = ${V * H}, Wout ${H}×${V} = ${V * H}. 합 = ${ans}. 어휘 수가 커질수록 이 계산이 병목이 되어 Chapter 15의 속도 개선이 필요해집니다.`
    };
  },
  pow075({ pick }) {
    const a = pick([16, 81, 256, 625, 10000]);
    const ans = Math.round(Math.pow(a, 0.75));
    return {
      question: `어떤 단어 A의 말뭉치 출현 확률이 단어 B의 ${a}배이다. 네거티브 샘플링에서 확률을 0.75제곱한 뒤, A의 값은 B의 몇 배가 되는가?`,
      answer: String(ans),
      options: choices(String(ans), [String(a), String(Math.round(Math.sqrt(a))), String(a / 2)], ans, 2, 0),
      explanation: `${a}^0.75 = ${ans}. 0.75제곱을 하면 빈도 차이가 ${a}배에서 ${ans}배로 줄어, 드문 단어도 부정적 예로 조금 더 잘 뽑힙니다.`
    };
  },
  embedBack({ int }) {
    const i0 = int(0, 4);
    let i1 = int(0, 4);
    if (i1 === i0) i1 = (i0 + 1) % 5;
    const [a, b, c] = [int(1, 9), int(1, 9), int(1, 9)];
    const ans = a + c;
    return {
      question: `Embedding 계층의 역전파는 dW[idx] += dh 이다. idx=[${i0}, ${i1}, ${i0}], 각 행으로 전해진 dh가 스칼라로 [${a}, ${b}, ${c}]일 때, 계산 후 dW[${i0}]의 값은?`,
      answer: String(ans),
      options: choices(String(ans), [String(c), String(a), String(a * c), String(b + c)], ans, 1, 0),
      explanation: `인덱스 ${i0}이 두 번 나오므로 ${a} + ${c} = ${ans}로 더해야 합니다. 단순 대입(dW[idx]=dh)이면 마지막 값 ${c}만 남아 틀립니다.`
    };
  },
  negK({ pick }) {
    const K = pick([2, 3, 5, 10, 20]);
    return {
      question: `네거티브 샘플링에서 부정적 예를 K=${K}개 샘플링한다. 타깃 하나당 수행하는 이진 분류(시그모이드 + 교차 엔트로피)는 몇 번인가?`,
      answer: String(K + 1),
      options: choices(String(K + 1), [String(K), String(K - 1), String(2 * K)], K + 1, 1, 0),
      explanation: `긍정적 예 1개 + 부정적 예 ${K}개 = ${K + 1}번의 이진 분류 손실을 더합니다.`
    };
  },
  perplexity({ pick }) {
    const p = pick([0.5, 0.25, 0.2, 0.125, 0.1, 0.8, 0.4]);
    const ans = 1 / p;
    return {
      question: `언어 모델이 다음 단어의 정답에 확률 ${p}를 부여했다. 퍼플렉서티(확률의 역수)는?`,
      answer: num(ans, 3),
      options: choices(num(ans, 3), [num(p, 3), num(1 - p, 3), num(ans * 2, 3)], ans, 1, 3),
      explanation: `1/${p} = ${num(ans, 3)}. 퍼플렉서티는 작을수록 좋고, "다음 단어 후보의 분기 수"로 해석합니다.`
    };
  },
  rnnParams({ pick }) {
    const D = pick([3, 10, 50, 100]), H = pick([4, 8, 16, 100]);
    const ans = D * H + H * H + H;
    return {
      question: `RNN 계층 hₜ = tanh(hₜ₋₁·Wh + xₜ·Wx + b)에서 입력 차원 D=${D}, 은닉 상태 크기 H=${H}일 때 학습 매개변수(Wx, Wh, b)의 총 개수는?`,
      answer: String(ans),
      options: choices(String(ans), [String(D * H + H * H), String(D * H + H), String(D * H * H)], ans, H, 0),
      explanation: `Wx: ${D}×${H} = ${D * H}, Wh: ${H}×${H} = ${H * H}, b: ${H}. 합 = ${ans}. 시간 단계가 몇 개로 펼쳐지든 가중치는 공유되므로 개수는 변하지 않습니다.`
    };
  },
  tbpttOffset({ int, pick }) {
    let L, B;
    do { L = pick([600, 1000, 1200]); B = pick([2, 3, 4, 5]); } while (L % B !== 0);
    const j = int(1, B - 1);
    const ans = j * (L / B);
    return {
      question: `길이 ${L}인 시계열 데이터를 배치 크기 ${B}로 Truncated BPTT 학습한다. 각 샘플의 시작 위치는 L/B 간격으로 어긋나게 둔다. 0부터 세어 ${j}번째 샘플의 시작 위치(오프셋)는?`,
      answer: String(ans),
      options: choices(String(ans), [String(L / B), String(j * L), String(ans + L / B)], ans, L / B, 0),
      explanation: `간격 L/B = ${L}/${B} = ${L / B}, ${j}번째이므로 ${j}×${L / B} = ${ans}. (슬라이드 예: L=1000, B=2 → 오프셋 0, 500)`
    };
  },
  jointProb({ pick }) {
    const [p1, p2, p3] = [pick([0.5, 0.4, 0.2]), pick([0.5, 0.4, 0.25, 0.1]), pick([0.5, 0.2, 0.1, 0.8])];
    const ans = p1 * p2 * p3;
    return {
      question: `P(w₁)=${p1}, P(w₂|w₁)=${p2}, P(w₃|w₁,w₂)=${p3}일 때 문장의 동시 확률 P(w₁, w₂, w₃)는?`,
      answer: num(ans),
      options: choices(num(ans), [num(p1 + p2 + p3), num((p1 + p2 + p3) / 3), num(p1 * p2)], ans, 0.05, 4),
      explanation: `동시 확률은 조건부 확률의 곱: ${p1}×${p2}×${p3} = ${num(ans)}. 언어 모델은 이 곱을 크게 만드는 방향으로 학습합니다.`
    };
  },
  rnnShape({ pick }) {
    let N, T, D, H;
    do { N = pick([2, 4, 8]); T = pick([3, 5, 10]); D = pick([6, 7, 100]); H = pick([4, 9, 16]); } while (new Set([N, T, D, H]).size < 4);
    const ans = `(${N}, ${T}, ${H})`;
    return {
      question: `Time RNN 계층의 입력 xs의 모양이 (N, T, D) = (${N}, ${T}, ${D})이고 은닉 상태 크기가 H=${H}이다. 출력 hs의 모양은?`,
      answer: ans,
      options: choices(ans, [`(${N}, ${T}, ${D})`, `(${T}, ${N}, ${H})`, `(${N}, ${H})`]),
      explanation: `각 시각 t의 은닉 상태 hₜ(N×H)를 T개 모으므로 (N, T, H) = ${ans}. 입력 차원 D는 Wx를 거치며 H로 바뀝니다.`
    };
  },
  graphBack({ int, pick }) {
    const x = int(2, 5), y = int(2, 5), z = int(1, 6), w = int(2, 5);
    const a = x * y, b = a + z, L = b * w;
    const t = pick(['x', 'y', 'z', 'w']);
    const val = { x: w * y, y: w * x, z: w, w: b }[t];
    const wr = { x: [w * x, y, w + y], y: [w * y, x, w + x], z: [1, b, w * x * y], w: [w, a, L] }[t];
    return {
      question: `계산 그래프: a = x×y (곱셈), b = a + z (덧셈), L = b×w (곱셈). x=${x}, y=${y}, z=${z}, w=${w}일 때 역전파로 구한 ∂L/∂${t}는? (맨 끝 L에서 1로 시작)`,
      answer: String(val),
      options: choices(String(val), wr.map(String), val, 1, 0),
      explanation: `순전파: a=${a}, b=${b}, L=${L}. 역전파는 오른쪽에서 왼쪽으로: L=b×w(곱셈)에서 ∂L/∂b = w = ${w}, ∂L/∂w = b = ${b}. b=a+z(덧셈)는 그대로 통과해 ∂L/∂a = ∂L/∂z = ${w}. a=x×y(곱셈)는 상대 입력을 곱해 ∂L/∂x = ${w}×${y} = ${w * y}, ∂L/∂y = ${w}×${x} = ${w * x}. 따라서 ∂L/∂${t} = ${val}입니다.`
    };
  },
  lstmParams({ pick }) {
    const D = pick([3, 10, 50, 100]), H = pick([4, 8, 16, 100]);
    const ans = 4 * H * (D + H + 1);
    return {
      question: `LSTM 계층은 f, g, i, o 네 식의 가중치를 모아 한 번의 아핀 변환으로 계산한다. 입력 차원 D=${D}, 은닉 상태 크기 H=${H}일 때 학습 매개변수(Wx, Wh, b)의 총 개수는?`,
      answer: String(ans),
      options: choices(String(ans), [String(D * H + H * H + H), String(4 * H * (D + H)), String(4 * D * H + 4 * H)], ans, H, 0),
      explanation: `네 식을 모으면 Wx: ${D}×${4 * H} = ${D * 4 * H}, Wh: ${H}×${4 * H} = ${H * 4 * H}, b: ${4 * H}. 합 = ${ans}. 같은 크기의 RNN(${D * H + H * H + H}개)보다 정확히 4배입니다.`
    };
  },
  clip({ pick }) {
    const [a, b, n] = pick([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20]]);
    const th = pick([2, 4]);
    const k = th / n;
    const ans = pt(a * k, b * k);
    return {
      question: `기울기 g=(${a}, ${b}) (L2 노름 ‖g‖=${n})에 문턱값 ${th}로 기울기 클리핑을 적용했다. 클리핑 후의 기울기는? (‖g‖가 문턱값 이상이면 g ← (문턱값/‖g‖)·g)`,
      answer: ans,
      options: choices(ans, [pt(a, b), pt(a * th, b * th), pt(a / th, b / th)]),
      explanation: `‖g‖=${n} > 문턱값 ${th}이므로 수정합니다. 배율 = ${th}/${n} = ${num(k)} → (${a}×${num(k)}, ${b}×${num(k)}) = ${ans}. 방향은 그대로 두고 크기만 문턱값으로 줄입니다. 기울기 폭발 대책입니다.`
    };
  },
  lstmCell({ pick }) {
    const f = pick([0, 0.5, 1]), i = pick([0, 0.5, 1]), cp = pick([2, 4, 6]), g = pick([-0.5, 0.5, 1]);
    const c = f * cp + i * g;
    return {
      question: `LSTM에서 forget 게이트 f=${f}, input 게이트 i=${i}, 이전 기억 셀 cₜ₋₁=${cp}, 새로운 기억 g=${num(g)}일 때 cₜ = f⊙cₜ₋₁ + i⊙g 의 값은? (스칼라로 계산)`,
      answer: num(c),
      options: choices(num(c), [num(f * cp), num(i * g), num(cp + g)], c, 0.5, 2),
      explanation: `cₜ = ${f}×${cp} + ${i}×${sg(g)} = ${num(f * cp)} + ${num(i * g)} = ${num(c)}. forget 게이트는 "이전 기억을 얼마나 남길지", input 게이트는 "새 기억 g를 얼마나 더할지"를 정합니다. 이후 hₜ = o⊙tanh(cₜ)로 은닉 상태를 냅니다.`
    };
  }
};

export function makeVariant(name, random = Math.random) {
  return GEN[name](kit(random));
}
export function makeBase(name, id) {
  return GEN[name](kit(seeded(hashSeed(id))));
}
export function makeDifferentVariant(name, previousText, random = Math.random) {
  let v;
  for (let i = 0; i < 30; i++) { v = makeVariant(name, random); if (v.question !== previousText) return v; }
  return v;
}
