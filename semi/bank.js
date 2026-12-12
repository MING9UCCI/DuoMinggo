// 반도체와 생성형 AI 디자인 기말고사 문제은행 (9~14주차 · 총 100문제)
// 출처 표기 [주차-차시]는 강의 PDF 기준입니다.

export const CHAPTERS = {
  9: '9주차 AI 사운드 생성',
  10: '10주차 하드웨어(반도체) 제약과 AI 활용',
  11: '11주차 AI 영상 생성 1',
  12: '12주차 AI 영상 생성 2',
  13: '13주차 멀티모달 AI 생성',
  14: '14주차 AI 한계와 응용 사례'
};
const pad = n => String(n).padStart(2, '0');
const counter = {};
const base = (ch, sub, extra) => {
  counter[ch] = (counter[ch] || 0) + 1;
  return { id: `s${pad(ch)}-${pad(counter[ch])}`, chapter: CHAPTERS[ch], ch, source: `${ch}주차 ${sub}차시 강의자료`, aliases: [], options: [], ...extra };
};
const mc = (ch, sub, question, answer, wrong, explanation) => base(ch, sub, { type: 'mc', question, answer, options: [answer, ...wrong], explanation });
const ox = (ch, sub, question, truth, explanation) => base(ch, sub, { type: 'ox', question, answer: truth ? 'O' : 'X', options: ['O', 'X'], explanation });
const sh = (ch, sub, question, answer, aliases, explanation) => base(ch, sub, { type: 'short', question, answer, aliases: [answer, ...aliases], explanation });

const Q = [
  // ───── 9주차 · AI 사운드 생성 (18) ─────
  mc(9, 1, '2022년 기준 "DEEP LEARNING FRAMEWORK – IMAGE VS MUSIC" 슬라이드에서 음악 AI 쪽에 속하지 않는 것은?', 'Parti', ['AIVA', 'Soundraw', 'Boomy'], 'Parti는 Google의 이미지 생성 AI입니다. 음악 쪽: AIVA, Boomy, Soundraw, Amper Music, Ecrett Music, Soundful, MuseNet, Amadeus Code + Magenta.'),
  mc(9, 1, 'MIDI 파일에 대한 설명으로 옳은 것은?', '연주 정보(performance information)를 담아 악기(사운드 소스)를 언제든 바꿀 수 있다', ['음파(sound waves) 정보를 담고 있어 그 자체로 소리가 난다', '이미 녹음된 웨이브라 악기를 바꿀 수 없다', 'Audio Files 폴더에 별도 파일로 저장된다'], 'MIDI는 연주 정보(명령값)라 MIDI만으로는 소리가 나지 않고 악기 교체가 가능합니다. 나머지 보기는 Audio 파일의 특징입니다.'),
  ox(9, 1, 'MIDI 데이터는 보통 DAW(Pro Tools)의 세션·프로젝트 파일 안에 저장되고, 오디오 데이터는 오디오 파일 폴더에 별도로 저장된다.', true, 'Comparison of MIDI and Audio 표: MIDI는 Pro Tools session 안, Audio는 Audio Files 폴더에 별도 파일.'),
  mc(9, 1, '구글의 이 프로젝트를 제외하면 Music AI 분야는 CV·NLP에 비해 기술적으로 크게 발전하지 못했다. 이 프로젝트는?', 'Magenta', ['Parti', 'Imagen', 'Lyria'], 'PPT: "구글의 Magenta 프로젝트를 제외하고는 Music AI 분야가 그렇게 기술적으로 발전하지는 못함". Magenta는 TensorFlow 기반입니다.'),
  sh(9, 1, '가로축이 시간, 세로축이 주파수(kHz)이고 색으로 신호 세기(dBFS)를 나타내는 그래프는?', '스펙트로그램', ['spectrogram', '스펙토그램'], '음성 AI에서는 컴퓨터가 소리와 주파수를 바로 분석할 수 없어 스펙트로그램이 빠지지 않고 쓰입니다.'),
  mc(9, 2, 'Suno에 대한 설명으로 옳지 않은 것은?', '무료 버전은 하루 3곡까지만 생성할 수 있다', ['MS Copilot과 Bing AI에 플러그인으로 탑재되어 있다', '멜로디뿐 아니라 가사도 함께 생성한다', '한글을 포함한 여러 언어로 프롬프트 입력이 가능하다'], 'Suno 무료 버전은 하루 10곡까지 생성 가능합니다.'),
  mc(9, 2, 'Udio에 대한 설명으로 옳은 것은?', '가사 생성에는 LLM, 음악 생성에는 확산 모델(Diffusion)을 사용한다', ['OpenAI 연구원들이 개발했다', '프롬프트 입력 후 노래 생성에 10분 이상 걸린다', '가사는 생성하지 못하고 연주곡만 만든다'], 'Udio: 구글 딥마인드 출신 연구원 개발, 40초 안에 생성, 가사 LLM + 음악 Diffusion, Suno의 강력한 경쟁자.'),
  sh(9, 2, 'Udio는 텍스트 프롬프트를 입력하면 몇 초 안에 노래를 생성하는가?', '40초', ['40'], 'Udio는 구글 딥마인드 출신 연구원들이 만든 서비스로, 40초 안에 노래를 생성합니다.'),
  mc(9, 2, 'Riffusion의 기반으로 슬라이드에 적힌 것은?', 'Stable diffusion + AUTOMATIC1111', ['Magenta + TensorFlow', 'GPT-2 + MIDI', 'SoundStream + w2v-BERT'], 'Riffusion 슬라이드 아래 검은 박스에 "Stable diffusion + AUTOMATIC1111"이라고 적혀 있습니다. 예시 텍스트는 "desert on hiphop".'),
  mc(9, 2, 'MuseNet(OpenAI, 2019)에 대한 설명으로 옳은 것은?', '수십만 개의 MIDI 파일로 다음 토큰을 예측하도록 학습했고 GPT-2와 같은 transformer 기술을 쓴다', ['raw audio로 노래까지 생성한다', '텍스트-오디오 쌍으로 학습했고 AudioLM과 MuLan을 기반으로 한다', '구글 딥마인드가 만든 음악 생성 모델이다'], 'MuseNet: 10개 악기, 4분 길이 곡, MIDI 학습, GPT-2 transformer. 예시는 Chopin 스타일로 Pink Panther Theme 즉흥 연주. (AudioLM+MuLan은 MusicLM 설명이라 혼동 주의)'),
  ox(9, 2, 'OpenAI의 Jukebox는 노래(가창)를 포함한 음악을 raw audio로 생성한다.', true, 'Jukebox(2020.4.30): generates music, including rudimentary singing, as raw audio.'),
  mc(9, 2, '오디오를 AI 학습용 스펙트로그램 데이터로 만드는 과정에 포함되지 않는 것은?', '오디오를 MIDI로 바꿔 악기를 교체한다', ['WAV 파일로 변환한다', '고속 푸리에 변환(FFT)으로 주파수를 분리한다', '스펙트로그램을 array로 만들고 레이블링한다'], '순서: WAV 변환 → bit rate·size 맞추기 → FFT로 주파수 분리 → Melody scale로 분류 → array로 만들고 레이블링.'),
  sh(9, 2, '주어진 가사로 전체 곡을 생성하는 "lyrics2song" 작업을 하는 오픈소스 음악 생성 모델은?', 'YuE', ['yue', '유이'], 'YuE: Open Music Foundation Models for Full-Song Generation (M-A-P / HKUST).'),
  mc(9, 3, '"음악 DNA 요약 전문가"로 비유되며 두 곡을 자연스럽게 섞는(블렌딩) 데 강한 모델은?', 'Music VAE', ['Music Transformer', 'MuseNet', 'Jukebox'], 'Music VAE: 압축·재구성, 잠재 공간(Latent Space), Interpolation. 슬픈 노래 + 신나는 노래 → "슬프면서도 약간 신나는" 노래.'),
  mc(9, 3, 'Music Transformer가 긴 곡에서도 음표 사이의 거리를 정확히 계산하게 해 주는 기술은?', '상대적 위치 인코딩', ['잠재 공간 보간', 'KL Divergence', '네거티브 샘플링'], 'Music Transformer: "긴 음악의 흐름을 기억하는 천재 작곡가", Self-Attention + 상대적 위치 인코딩, 5분 이상 긴 곡도 막힘없이.'),
  sh(9, 3, '사이키델릭한 고양이 옆에서 바흐가 건반을 치는 그림으로 소개된, 억양 바꾸기 등을 하는 NVIDIA의 생성형 오디오 모델은?', 'Fugatto', ['fugatto', '푸가토', 'Fugatto 1'], 'Fugatto = Foundational Generative Audio Transformer Opus 1. 지시 조합 방법은 ComposableART.'),
  mc(9, 3, 'AudioLM에서 Semantic tokens를 만드는 구성 요소는?', 'w2v-BERT(중간층) + k-means', ['SoundStream의 RVQ', 'HiFi-GAN', 'Discriminator'], 'SoundStream → Acoustic tokens(고품질 합성), w2v-BERT 중간층 + k-means → Semantic tokens(장기 구조 일관성).'),
  mc(9, 3, '100개 이상의 언어와 700개의 음성을 지원하는 텍스트 음성 변환 도구는?', 'Narakeet', ['Murf', 'VoxBox', 'Speechify'], 'Lovo.ai(다양한 음성), Murf(전문 음성 합성), Speechify(보이스오버+비디오 편집), VoxBox(복제·녹음 올인원), Narakeet(100+ 언어, 700 음성).'),

  // ───── 10주차 · 하드웨어(반도체) 제약 (18) ─────
  mc(10, 1, '트랜스포머 아키텍처를 처음 제안한 2017년 논문의 제목은?', 'Attention Is All You Need', ['ImageNet Classification with Deep CNNs', 'Generative Adversarial Nets', 'Deep Residual Learning'], 'Ashish Vaswani & Noam Shazeer et al., 2017. 핵심은 중요한 내용을 기억하는 Attention 메커니즘입니다.'),
  ox(10, 1, '강의에서는 CV·NLP·Speech·번역·RL 등 모든 AI 알고리즘이 "트랜스포머"란 모델로 통일되는 중이라고 설명했다.', true, 'Before: CNN, RNN/LSTM, Deep Belief Nets, Seq2Seq, BC/GAIL → After: 모두 트랜스포머.'),
  sh(10, 1, '토큰을 생성할 때마다 매번 재계산하지 않고 저장해 둔 Key·Value를 꺼내 쓰는, 트랜스포머의 주요 성능 향상 개념은?', 'KV cache', ['KV 캐시', 'Key-Value Cache', 'kvcache'], 'Prefilling에서 K, V를 저장하고 Decoding에서 K-cache, V-cache를 가져옵니다. 더 많은 고민 = 더 많은 메모리.'),
  mc(10, 1, 'KV cache를 주로 저장하는 메모리와 그 이유로 옳은 것은?', 'HBM — DRAM까지 갔다 오면 너무 느리기 때문', ['DRAM — HBM보다 빠르기 때문', 'NAND Flash — 가장 빠르기 때문', 'SRAM — 용량이 가장 크기 때문'], '피라미드(위→아래): CPU/GPU → Cache(SRAM) → HBM → DRAM → NAND Flash. 위로 갈수록 빠르고, 아래로 갈수록 쌉니다.'),
  ox(10, 1, 'GPQA Diamond(박사 수준 과학 문제)에서 o1(78.0)은 expert human(69.7)보다 높은 점수를 받았다.', true, 'o1은 초창기 Thinking model. 박사학위자 레벨 테스트에서 사람보다 우수, 수학·코딩 등 논리적 추론에서 비약적 발전.'),
  mc(10, 1, '강의에서 ChatGPT의 Auto 모드를 해석한 내용은?', '최대한 KV cache를 아끼겠다는 OpenAI의 의지', ['항상 가장 똑똑한 모델을 쓰겠다는 의지', '사용자의 개인정보를 보호하겠다는 의지', 'GPU 대신 CPU를 쓰겠다는 의지'], '대화·생각이 길수록 Context length(KV cache)가 늘어 HBM이 필요하므로, 서비스는 Context length를 아끼려 하고 새 창 대화를 유도합니다.'),
  mc(10, 1, 'AI 사용의 세부전략(하드웨어를 이해할 때)으로 옳지 않은 것은?', '정을 쌓기 위해 긴 인사말로 대화를 시작한다', ['명확한 지시로 Context Length를 절약한다', '새 창으로 넘어갈 때 이전 대화를 요약해 붙여 넣는다', '텍스트와 사진 중 효율적인 입력 방식을 고른다'], '"긴 인사말(X), 명확한 지시(O)". 사람처럼 대하되, 사람이 아닌 부분(반도체)을 고려한 전략이 필요합니다.'),
  sh(10, 2, 'OpenAI가 2033년까지 필요하다고 한 AI 데이터센터 전력 규모는? (단위 포함)', '250GW', ['250 GW', '250기가와트'], '2025 초 0.23GW → 2025 말 2GW → 2033년 250GW (8년간 125배). 1GW급 구축비용 ~$50B, 핵발전소 1기 ~1GW.'),
  mc(10, 2, '강의에 나온 비교 수치로 옳은 것은?', '한국 전력소비 ~70GW', ['카카오 안산 데이터센터 ~5GW', '핵 발전소 1기 발전량 ~10GW', '1GW급 데이터센터 구축비용 ~$5B'], '핵발전소 1기 ~1GW, 카카오 안산 데이터센터 ~0.05GW, 한국 전력소비 ~70GW, 1GW급 데이터센터 ~$50B.'),
  mc(10, 2, '"사람들의 의문" 슬라이드의 4가지 질문에 포함되지 않는 것은?', '물(냉각수)은 충분한가?', ['돈(~$10,000B)은 어디서?', '반도체 칩은 충분한가?', '구리는 충분한가?'], '4칸: $10,000B Where from? / Enough Chips? / Enough Power? / Enough Copper?'),
  mc(10, 2, 'Prefill 단계와 Decode 단계에 대한 설명으로 옳은 것은?', 'Prefill은 Compute-Bound, Decode는 Memory-Bound이다', ['Prefill은 Memory-Bound, Decode는 Compute-Bound이다', '둘 다 Memory-Bound이다', '둘 다 Compute-Bound이다'], 'Prefill: GPU가 입력을 연산(메모리는 상대적으로 쉼). Decode: 이전 내용을 확인하며 다음 단어 발화(GPU는 상대적으로 쉼).'),
  mc(10, 2, '엔비디아 Rubin CPX의 전략은?', 'Prefill에는 일반 DRAM, Decode에는 HBM을 사용하는 분리 전략', ['Prefill과 Decode 모두 HBM만 사용', 'Prefill에는 HBM, Decode에는 SSD를 사용', 'KV cache를 사용하지 않는 전략'], 'Inference is Two Workloads — Disaggregated Inference Serving. 비싸고 구하기 어려운 HBM을 덜 쓰는 방법입니다.'),
  mc(10, 2, '엔비디아 ICMS(Inference Context Memory Storage)에 대한 설명으로 옳은 것은?', 'NAND Flash(SSD)를 활용해 G3.5 수준으로 새롭게 런칭했다', ['GPU HBM을 대체하는 G1 메모리이다', 'DRAM을 늘려 G2를 확장한 것이다', 'KV cache를 완전히 없애는 기술이다'], '26년 1월 발표. "도서관 중에서도 더 가깝고 정보검색이 빠른 도서관을 만든 격" → 기억 용량↑, 접근속도↑.'),
  ox(10, 2, '"4대 메모리가 다 말랐다" 기사에서 4대 메모리는 D램, 낸드플래시, HBM, SRAM이다.', false, '4대 주요 메모리는 D램, 낸드플래시, 하드디스크(HDD) 등으로, HDD까지 동시에 부족한 건 30년 업력 사상 처음이라고 했습니다(ADATA 회장).'),
  mc(10, 2, '강의 속 쿠팡 구매 사례에서 노트북용 DDR4 32GB 램 가격은 9개월 동안 약 몇 배 올랐는가?', '약 5배 (AI-flation)', ['약 2배', '약 10배', '거의 변화 없음'], '2025.4.24 78,000원 → 2026.1.16 363,840원. 다나와 최저가 기준 25년 10월부터 상승 시작.'),
  mc(10, 3, '강의에서 1분짜리 영상의 크기는 1000단어 텍스트 파일 크기의 몇 배라고 했는가?', '20,000배', ['200배', '2,000배', '200,000배'], '데이터 타입이 텍스트 → 숏폼/이미지로 바뀌며 저장 공간 부담이 커집니다.'),
  mc(10, 3, '할루시네이션 확률이 5%인 AI 에이전트가 10단계를 거칠 때 성공 확률은 약?', '0.6', ['0.95', '0.5', '0.9'], '성공확률 = (0.95)ⁿ, 0.95¹⁰ ≈ 0.6. 에이전트 성공 조건: ① AI 모델의 자체 능력 ② Context 정보 저장 능력.'),
  mc(10, 3, 'MCP(Model-Context Protocol)가 에이전트 개발을 가속화하는 이유로 강의에서 든 것은?', 'M × N 연결을 M + N 수준으로 단순화한다', ['모든 AI 모델을 하나로 합친다', 'GPU 없이 AI를 실행하게 한다', 'KV cache 크기를 0으로 만든다'], 'Before MCP: 엉킨 선 / After MCP: 허브 하나. 각 에이전트가 모듈화되어 더 추상화된 Context 공유.'),

  // ───── 11주차 · AI 영상 생성 1 (17) ─────
  sh(11, 1, 'LoRA는 무엇의 줄임말인가?', 'Low-Rank Adaptation', ['low rank adaptation', '로우 랭크 어댑테이션'], 'LoRA: 기존 모델에 새로운 피사체를 학습시키는 추가 학습 기법. small Stable Diffusion models that apply tiny changes to standard checkpoint models.'),
  ox(11, 1, 'LoRA가 필요한 이유 중 하나는 "목표 이미지가 생성될 때까지 계속해서 뽑기를 해야 한다"는 문제를 해결하기 위해서다.', true, '문제점: 마이너한 결과는 "비슷한" 수준밖에 안 나옴 / 유명 캐릭터도 다른 캐릭터가 됨 / 계속 뽑기 필요 → 추가학습으로 해결.'),
  mc(11, 1, 'Stable Diffusion web UI에서 동영상을 입력해 다른 스타일의 영상으로 바꾸는 기능은?', 'mov2mov', ['img2img', 'txt2img', 'deforum'], '슬라이드: img2img / deforum / mov2mov. mov2mov 탭에서 영상을 업로드합니다.'),
  mc(11, 1, 'Deforum animation_prompts 예시에서 0, 30, 60, 90이 의미하는 것은?', '프롬프트가 바뀌는 프레임 번호', ['이미지 해상도', '초 단위 영상 길이', '시드 값'], '0: red apple → 30: fruits → 60: trees → 90: leaves, 모두 "trending on Artstation".'),
  mc(11, 1, 'ComfyUI에 대한 설명으로 옳지 않은 것은?', '복잡한 작업 흐름을 쓰려면 반드시 파이썬 코드를 작성해야 한다', ['그래프·노드·플로우차트 기반 인터페이스를 쓴다', '워크플로우를 JSON 파일로 저장하고 로드할 수 있다', '워크플로우 변경 사항이 있는 부분만 재실행한다'], 'ComfyUI는 코드를 작성할 필요 없이 Stable Diffusion 워크플로우를 실험·생성할 수 있는 모듈식 GUI·백엔드입니다.'),
  sh(11, 1, 'ComfyUI에서 GPU 메모리가 3GB 미만인 GPU에서도 작동하게 해 주는 옵션은?', '--lowvram', ['lowvram', '-lowvram'], 'CPU만 사용하는 옵션은 --cpu입니다. 비동기 큐 시스템으로 여러 작업을 동시에 처리합니다.'),
  mc(11, 1, 'ComfyUI 사용법으로 옳은 것은?', '빈 공간을 더블 클릭하면 모든 노드 목록과 검색 바가 나온다', ['노드는 키보드 단축키로만 추가할 수 있다', 'CTRL + 드래그로 노드를 삭제한다', '노드의 색상은 바꿀 수 없다'], '우클릭으로 노드 추가, 더블 클릭으로 목록·검색, CTRL+드래그 다중 선택, SHIFT+드래그 함께 이동, 색상 변경 가능.'),
  mc(11, 2, '텍스트 기반 영상 서비스와 특징의 연결이 옳은 것은?', 'Synthesia — AI 아바타로 텍스트 기반 비디오 생성', ['Vrew — 쇼츠 특화, 블로그를 동영상으로 전환', 'Pictory — 자동 자막 생성·음성 변환', 'Wisecut — AI 아바타 기업 교육 영상'], 'Vrew: 자동 자막·음성 변환 / Pictory: 쇼츠, 블로그→동영상 / Wisecut: 일시 중지 제거·자막 / Invideo AI: 프롬프트로 자동 영상 / Movavi: 소셜 미디어 품질 향상.'),
  mc(11, 2, '"쇼츠를 만들려는 사용자에게 특화, 블로그를 동영상으로 전환하는 데 유용"한 서비스는?', 'Pictory', ['Synthesia', 'Vrew', 'Movavi Video Editor'], 'Pictory는 하이라이트 릴 제작, 블로그→동영상 전환에 유용합니다.'),
  ox(11, 2, 'Hailuo AI는 MINIMAX의 생성형 인공지능 비디오 서비스이다.', true, 'minimax-ai.org, hailuoai.video — "Hailuo AI - MINIMAX의 생성형 인공지능 비디오".'),
  mc(11, 2, 'Meta AI Text-to-Video 예시 4분할 이미지에 포함되지 않은 프롬프트는?', 'A cat playing piano on the moon', ['A dog wearing a superhero cape flying through the sky', 'A spaceship landing on Mars', 'A horse drinking water'], '네 번째는 "An artist\'s brush painting on a canvas close up, highly detailed"입니다.'),
  sh(11, 3, 'Google Flow(Veo 3)는 텍스트 프롬프트로 몇 초 길이의 고화질 영상을 생성하는가?', '8초', ['8'], 'Flow: 8초 고화질 영상, Veo 3로 오디오(음악·대사·효과음) 포함, Imagen 4 지원, Gemini 연동, 카메라 제어, 장면 빌더, 자산 관리, Flow TV.'),
  mc(11, 3, '비디오 파운데이션 모델 표(2025 기준)에서 모델과 개발사의 연결이 옳지 않은 것은?', 'Goku — OpenAI', ['Sora — OpenAI', 'Qwen2.5-VL — Alibaba', 'Nova Reel/Canvas — Amazon'], 'Goku는 ByteDance입니다. Veo — Google DeepMind, NeMo Video — NVIDIA, DeepSeek V3/R1 — DeepSeek, Wan2.1 — Wan(오픈소스).'),
  mc(11, 3, 'Sora의 주요 특징/아키텍처로 표에 적힌 것은?', 'Diffusion Transformer, 패치 기반', ['4K 해상도, 물리 시뮬레이션, 카메라 제어', '비전-언어, 1시간 이상 비디오 분석', '강화학습, 고급 추론'], '4K·물리 시뮬레이션·카메라 제어는 Veo, 1시간 이상 비디오 분석은 Qwen2.5-VL, 강화학습·고급 추론은 DeepSeek입니다.'),
  mc(11, 3, '영상 생성의 일관성 유지(Temporal consistency) 방법 7가지에 포함되지 않는 것은?', '프레임마다 시드를 무작위로 바꾼다', ['키프레임 기반 접근', '메모리 메커니즘 도입', '다중 해상도 접근법'], '7가지: 시간적 일관성 모델, 키프레임 기반, 메모리 메커니즘, 장면 그래프, 다중 해상도, 피드백 루프, 도메인 특화 훈련.'),
  mc(11, 3, '한 장의 인물 사진(Subject Reference)만으로 일관된 얼굴과 스타일의 AI 영상을 만드는 방법은?', 'Hailuo AI(하일루오)', ['Midjourney 무드보드', 'ComfyUI IP-Adapter', 'KREA HUALIO/Flux'], 'KREA는 3~50장을 올려 개인화 모델 훈련, IP-Adapter는 참조 이미지(FaceID·InsightFace), Midjourney는 무드보드로 스타일 학습.'),
  ox(11, 3, 'VLDM은 기존 텍스트-이미지 시스템 위에 시간적 계층(temporal layers)을 얹는 프레임워크이며, 연구팀은 오픈소스라는 이유 등으로 Stable Diffusion을 사용했다.', true, '고정된 인코더가 프레임을 독립 처리하고, 비디오 인식 계층이 프레임 간 일관성을 강제합니다(광류와 유사).'),

  // ───── 12주차 · AI 영상 생성 2 (16) ─────
  mc(12, 1, '지능형 영상 후처리에서 소개한 생성형 AI 기능 3가지는?', 'Upscaling / Denoising / Interpolation', ['Upscaling / Cropping / Rotation', 'Denoising / Compression / Encryption', 'Interpolation / Tracking / Rendering'], '업스케일링 / 디노이징 / 보간. TOPAZ LABS가 이 세 가지를 모두 다룹니다.'),
  sh(12, 1, '청록 머리 캐릭터 이미지를 classical image scaling(Lanczos)과 비교해 보여 준 업스케일링 도구는?', 'waifu2x', ['waifu 2x', '와이푸2x'], 'waifu2x.net, github.com/nagadomi/nunif. "A small image → 2x Resize" 비교 슬라이드.'),
  mc(12, 1, 'Interpolation(보간) 예시로 슬라이드에 나온 것은?', '레고 장면 Original(15 fps) → Interpolated(60 fps)', ['흑백 사진 → 컬러 사진', '저음질 MP3 → 고음질 WAV', '2D 사진 → 3D 메쉬'], '보간은 프레임 사이 중간 프레임을 만들어 움직임을 부드럽게 합니다. 백마 탄 기수 motion interpolation 예시도 있습니다.'),
  mc(12, 1, '"Fast Video Interpolation for any GPU"로 소개된 프레임 보간 도구는?', 'Flowframes', ['waifu2x', 'DBPN', 'DeNoise AI'], 'nmkd.itch.io/flowframes. DBPN은 Back-Projection 기반 업스케일링 구조입니다.'),
  ox(12, 1, 'Denoising 비교 슬라이드에는 DeNoise AI, Lightroom, Neat Image, DxO, Dfine 2, Capture One이 나온다.', true, 'Original ISO 6400 부엉이 눈 클로즈업으로 노이즈 제거 소프트웨어들을 비교했습니다(fstoppers).'),
  mc(12, 2, 'Autodesk Flow Studio의 이전 이름은?', 'Wonder Studio', ['Magic Studio', 'Move One', 'Dream Machine'], 'AI 기반 클라우드 3D 툴셋으로, 라이브 액션 푸티지를 편집 가능한 CG 장면으로 변환합니다.'),
  mc(12, 2, 'Autodesk Flow Studio가 매끄럽게 통합된다고 한 도구가 아닌 것은?', 'Photoshop', ['Maya', 'Blender', 'Unreal Engine'], 'Maya, Blender, Unreal Engine 및 USD와 통합. 프레임 단위로 조정 가능한 편집·내보내기.'),
  ox(12, 2, 'Flow Studio(Wonder studio version) 예시에서 장난감 총을 든 남성은 Post Production에서 노란 마네킹 로봇으로 바뀌었다.', true, 'Original vs Post Production 비교 슬라이드입니다.'),
  sh(12, 2, '강의에서 정리한 생성형 3D의 이론적 핵심: "형태는 ( )되는 것이 아니라 ( )된다." 두 빈칸을 순서대로 쓰면?', '저장, 계산', ['저장 계산', '저장/계산', '저장되는 것이 아니라 계산된다'], '형태는 선·면·정점이 아니라 공간 속 값(value)의 분포이며, 계산된 밀도·거리·확률의 결과입니다.'),
  mc(12, 2, '생성형 3D가 바꾸는 디자이너/아티스트의 역할 변화로 옳은 것은?', '제작자 → 선택자, 조형자 → 조건 설계자', ['선택자 → 제작자, 조건 설계자 → 조형자', '제작자 → 조형자', '디자이너의 역할은 변하지 않는다'], '디자인 = 결과물 생산 X, 형태가 생성되는 시스템 설계 O. "이 형태가 나오도록 어떤 조건을 줄 것인가?"'),
  mc(12, 2, '생성형 3D가 직접 메쉬를 만드는 대신 사용하는 개념이 아닌 것은?', '정점(vertex) 수작업 편집', ['잠재공간(Latent Space)', '연속 필드(Field)', '확률 분포(Probability Distribution)'], '생성형 3D는 대부분 직접 메쉬를 만들지 않고 잠재공간·연속 필드·확률 분포를 사용합니다.'),
  sh(12, 2, '3D 물체를 생성해 주는 모델 11가지(ProlificDreamer, DreamFusion, Magic3D, Zero-1-to-3 등)를 모아 놓은 생성 모델 툴은?', 'threestudio', ['three studio', '쓰리스튜디오'], '데모: huggingface.co/spaces/bennyguo/threestudio, 깃허브: threestudio-project/threestudio.'),
  mc(12, 2, 'DreamFusion에서 3D 오브젝트를 표현하는 방식은?', 'Neural Radiance Field(NeRF)', ['포인트 클라우드만 사용', 'MIDI 시퀀스', 'KV cache'], 'Prompt base 3D generation. 사전학습된 text-to-image diffusion(Imagen)을 prior로 활용합니다.'),
  mc(12, 3, 'Genie 2(Google DeepMind)에 대한 설명으로 옳은 것은?', '단일 프롬프트 이미지로 키보드·마우스로 플레이 가능한 3D 환경을 만드는 기반 세계 모델', ['텍스트로 4분짜리 음악을 만드는 모델', '사진의 노이즈를 제거하는 후처리 도구', 'Blender 렌더링 애드온'], 'A large-scale foundation world model. 구현된 에이전트를 훈련·평가하기 위한 환경을 생성합니다.'),
  mc(12, 3, 'ComfyUI-Blender(AIGODLIKE)에 대한 설명으로 옳은 것은?', 'ComfyUI 노드를 Blender 노드로 바꿔 Blender 안에서 ComfyUI를 쓸 수 있다', ['Blender 파일을 MIDI로 변환한다', 'Blender 없이 웹에서만 동작한다', 'ComfyUI를 제거하고 Blender만 남긴다'], '카메라를 실시간 입력 소스로 쓰고, AI full angle materials 생성, AI 애니메이션 보간·스타일 전환이 가능합니다.'),
  mc(12, 3, '"3D와 VFX의 생성적 확장"에서 촬영된 2D 영상으로 정교한 3D 공간을 복원해 "디지털 트윈 미학"을 제공하는 기술은?', 'NeRF & Gaussian Splatting', ['로토스코핑 & 트래킹', 'FFT & Melody scale', 'LoRA & IP-Adapter'], '로토스코핑·트래킹은 AI가 자동화하는 전통 VFX 공정(Augmented VFX)입니다. 미학적 요약: "실제를 모사하는 기술에서 가상을 실제처럼 직조하는 기술"로 진화.'),

  // ───── 13주차 · 멀티모달 AI 생성 (17) ─────
  mc(13, 1, '멀티 모달의 핵심 특징 3가지에 포함되지 않는 것은?', '단일 채널 최적화 (Single-channel Optimization)', ['통합적 이해 (Cross-modal Understanding)', '상호 변환 (Cross-modal Translation)', '맥락 강화 (Context Enrichment)'], '통합적 이해(상호 연관성 속에서 해석), 상호 변환(텍스트→이미지, 스케치→3D 등), 맥락 강화(정보 누락↓, 정확성·풍부함↑).'),
  ox(13, 1, '모달리티(Modality)란 정보가 표현·전달되는 형식 또는 감각 채널을 뜻하며, 멀티 모달 시스템은 이 중 두 개 이상을 결합한다.', true, '대표 모달리티: 텍스트, 이미지, 영상, 음성·소리, 3D 데이터, 센서 데이터(LiDAR, IMU, 생체 신호).'),
  mc(13, 1, '단일 모달 vs 멀티 모달 비교표에서 멀티 모달의 "상호작용" 특징은?', '대화·행위·공간 중심', ['명령 중심', '한 가지 방식', '제한적'], '단일 모달: 입력 텍스트만 / 이해 제한적 / 표현 한 가지 / 상호작용 명령 중심. 멀티 모달: 텍스트+이미지+음성 / 상황·맥락 이해 강화 / 복합적·확장적 표현 / 대화·행위·공간 중심.'),
  mc(13, 1, '"1 long video, 10 viral clips. Create 10x faster."를 내건 AI 영상 클리핑 도구는?', 'OpusClip', ['dzine', 'Krea', 'Lovable'], 'opus.pro. dzine은 "One Subscription for All AI Visual Tools", Lovable은 Web/dev 토탈 솔루션입니다.'),
  mc(13, 1, 'Total Solution type 중 "design" 분야로 소개되고 "THE DESIGN AGENT WHO CREATES BY YOUR SIDE"를 내건 것은?', 'LOVART', ['Lovable', 'FLORA', 'Higgsfield'], 'Lovart(design), Lovable(Web/dev), FLORA("Your Intelligent Canvas"), Higgsfield(Sora 2·Veo 3.1 등).'),
  mc(13, 1, 'MCP의 통신 방식으로 강의에 적힌 것은?', '표준 JSON-RPC 2.0 메시지 포맷', ['REST API 전용', 'gRPC 스트리밍', 'FTP 파일 전송'], '주요 특징: JSON-RPC 기반 통신(상태 기반 연결, 서버·클라이언트 능력 협상), 보안 중심 설계, 유연한 확장성.'),
  ox(13, 1, 'MCP는 보안 중심 설계로, 도구 사용에 대해 사용자의 명시적 승인이 필요하다.', true, '사용자 동의와 제어 최우선, 데이터 프라이버시 보호, 명시적 승인. 개발 철학: 개방성·안전성·실용성.'),
  mc(13, 1, 'Blender MCP 연결 순서에서 Blender의 BlenderMCP 탭에서 누르는 버튼은?', 'Connect to Claude', ['Connect to Gemini', 'Render Image', 'Export to Unity'], '3D View 사이드바(N) → BlenderMCP 탭 → (Poly Haven 선택) → Connect to Claude → 터미널에서 MCP 서버 실행 확인. 예시: Claude MCP로 미니멀한 DDP 만들기.'),
  mc(13, 2, '대한민국 저작권법 제35조의5(공정한 이용) 판단 시 고려 사항에 포함되지 않는 것은?', '저작자의 국적과 나이', ['이용의 목적 및 성격', '저작물의 종류 및 용도', '이용이 저작물의 현재·잠재적 시장 또는 가치에 미치는 영향'], '4가지: ① 이용의 목적 및 성격 ② 저작물의 종류 및 용도 ③ 이용된 부분의 비중과 중요성 ④ 시장·가치에 미치는 영향.'),
  mc(13, 2, '2008년 서울남부지법 판결(오락프로그램에서 영화 장면 약 3분 무단 인용)의 결과는?', '공정 이용이 아니며 SBS에 3백만원 배상 판결', ['공정 이용으로 인정되어 배상 없음', '1억 1천만원 전액 배상 판결', '형사 처벌만 내려짐'], '원고는 1억 1천만원을 청구했고 법원은 3백만원 배상을 판시. 근거: 인터넷 유료 방송, 동의를 받기 어렵지 않았던 점.'),
  ox(13, 2, '2006년 다음 커뮤니케이션이 사진작가의 "백두산 천지" 등 31점을 섬네일로 게시한 사건에서 대법원은 정당한 범위 내의 인용으로 평가했다.', true, '가로 3cm, 세로 2.5cm 섬네일로 포털에 올린 사건입니다.'),
  sh(13, 2, '2026.1.22 시행으로 소개된 "인공지능 발전과 신뢰 기반 조성 등에 관한 기본법"의 약칭은?', 'AI 기본법', ['인공지능 기본법', 'AI기본법'], '출처: 국가법령정보센터(law.go.kr).'),
  ox(13, 2, '한국 2025년 가이드라인에 따르면 순수 AI 출력물은 저작권 등록이 가능하다.', false, '순수 AI 출력은 저작권 없음(등록 불가). AI 결과에 인간이 편집·배열한 부분만 저작권 등록 가능합니다.'),
  mc(13, 2, '강의에서 제시한 AI 생성 이미지 실무 워크플로우 순서는?', '생성 → 약관 확인 → 인간 편집 → 사용', ['사용 → 생성 → 약관 확인', '인간 편집 → 생성 → 사용', '약관 확인 → 사용 → 생성'], '인간 편집 예: TouchDesigner나 Blender로 변형. 등록 시 AI 부분과 인간 창작 부분을 구분한 서류 제출.'),
  mc(13, 3, 'Heinz A.I. Ketchup 캠페인에서 AI의 역할로 강의가 정리한 것은?', 'AI를 창작자가 아니라 문화적 거울(테스트 도구)로 사용', ['AI가 최종 광고를 결정', 'AI가 새로운 케첩 맛을 개발', 'AI가 브랜드 로고를 새로 디자인'], '"AI조차 케첩을 상상하면 Heinz를 떠올린다." 시사점: 중요한 것은 AI 기술이 아니라 어떤 질문을 던졌는가. (DALL-E 사용, Rethink Canada)'),
  mc(13, 3, '영화 The Irishman(마틴 스코세이지)에서 AI가 활용된 방식은?', '배우 얼굴을 젊게 만드는 디에이징(de-aging)', ['배경음악 자동 작곡', '대본 자동 생성', '관객 반응 분석'], '장기간 인물 서사를 캐스팅 교체 없이 구현. AI는 단순 후반 효과가 아니라 연출 방식에 영향을 주는 기술.'),
  mc(13, 3, '강의 Wrap up의 핵심 정리: AI 시대의 창작자는 어떤 순서로 변화하는가?', '기술 사용자 → 선택자 → 질문자 → 책임자', ['질문자 → 기술 사용자 → 책임자 → 선택자', '책임자 → 선택자 → 기술 사용자', '선택자 → 기술 사용자 → 질문자'], '도구는 민주화되었지만 관점과 태도는 더 중요해졌다. 결국 남는 질문 "이 작업은 왜 \'내 것\'인가?"'),

  // ───── 14주차 · AI 한계와 응용 사례 (14) ─────
  sh(14, 1, '강의에서 정의한 "생성형 AI = ( ) 기반 예측 시스템"의 빈칸은?', '확률', ['확률 기반'], '사람처럼 의미를 이해하는 것이 아니라 패턴을 생성합니다. 한계 1: 문맥은 계산하지만 의미는 모른다.'),
  mc(14, 1, 'AI 결과가 항상 "그럴듯한" 이유로 강의가 든 것은?', '평균화의 문제 — 그럴듯함 = 평균값, 익숙한 스타일로 수렴', ['AI가 의미를 완벽히 이해하기 때문', '데이터 밖에서 더 강해지기 때문', '매번 완전히 새로운 스타일을 만들기 때문'], '새로운 것보다 안정성을 택하는 경향이 있습니다.'),
  mc(14, 1, '14주차 생성형 AI 한계 요약에서 AI가 "할 수 있는 것"은?', '패턴 생성, 부분적 결과', ['이해, 의도', '전체 구조 설계', '시간 흐름의 완벽한 제어'], '이해(X), 의도(X), 전체구조(X) / 패턴생성(O), 부분적결과(O).'),
  ox(14, 1, '생성형 AI의 한계 2는 "데이터 의존성과 편향"으로, AI는 데이터 밖으로 잘 나가지 못하고 편향과 누락을 재생산한다.', true, '학습 데이터에 강하게 의존하고, 데이터 밖에서는 급격히 약해집니다.'),
  ox(14, 1, '강의는 생성형 AI의 한계를 제거하는 접근을 가장 권장했다.', false, '"한계를 없애려 하지 말 것" — 한계를 제거하려는 접근보다 그것을 전제로 한 설계를 권장했습니다.'),
  mc(14, 1, '생성형 AI 응용 4단계 중 "AI를 정답 생성기가 아닌 방향을 열어주는 도구로" 쓰는 단계는?', '응용 1 – 방향, 아이디어 탐색', ['응용 2 – 작업 과정 설계', '응용 3 – 부분 Task 처리', '응용 4 – 전체 작업 통합'], '응용 2: 작업 흐름 설계 / 응용 3: 작업 단위 보조 도구 / 응용 4: 선택과 조합, 구조화, 의미부여.'),
  mc(14, 1, '"AI와 함께하는 공동 창작의 태도"에서 제시한 기준이 아닌 것은?', 'AI가 최종 선택을 책임진다', ['AI는 판단하지 않는다', 'AI는 책임지지 않는다', '선택은 인간의 몫'], 'AI는 판단하지 않고 책임지지 않습니다. 선택은 인간의 몫입니다.'),
  mc(14, 2, '학생 기말 프로젝트 예시 1(공간)의 주제는?', 'Naver Design popup-project (NAVER CLOVANOTE POP-UP)', ['Furniture for Post Human', '아이를 위한 정리 도구 키트', '시를 재해석한 칵테일 만들기'], '"말하는 순간을 기록하다". Record it → Translate it → Expand it → Visualize it. 공간: Live Session / Workflow Station / Record Grove.'),
  mc(14, 2, 'Naver 팝업 프로젝트의 공간 구성 3가지에 포함되지 않는 것은?', 'Dream Machine', ['Live Session', 'Workflow Station', 'Record Grove'], '1F Record Grove는 초록 젤리 같은 유기적 곡면 구조물 위에 사람들이 누워 쉬는 이미지입니다.'),
  ox(14, 2, '예시 2 "Furniture for Post Human"에서는 ChatGPT에게 포스트휴먼 캐릭터 60가지를 추천받은 뒤 2명을 골랐다.', true, '01* A post-human capable of body transformation / 02* A post-human whose body has become heavier due to mechanization. 표지 로고는 분홍 "sanho*".'),
  mc(14, 3, '학생 기말 프로젝트 예시 3(제품)의 주제는?', '아이를 위한 정리 도구 키트', ['인공지능을 활용한 가상 아이돌 제작', 'Naver Design popup-project', '시를 재해석한 칵테일 만들기'], '연두색 긴 집게 도구로 공을 집는 아기, 머리에 눈 모양 장치를 쓴 아이 사진이 나옵니다.'),
  mc(14, 3, '예시 4 "인공지능을 활용한 가상 아이돌 제작"의 로고에 적힌 이름은?', 'BAUDUCE 101', ['PRODUCE 101', 'BAUHAUS 404', 'sanho*'], '"In BAUHAUS — BAUDUCE 101", 빨강·검정·흰색 바우하우스풍 그리드 이미지입니다.'),
  sh(14, 3, '14주차 사례 분석 마지막 문장: "AI는 답을 주는 존재가 아니라, ( )을 확장하는 도구다." 빈칸은?', '질문', ['질문을'], '13주차 Heinz 사례의 "어떤 질문을 던졌는가"와 연결해서 기억하세요.'),
  mc(14, 3, '예시 5의 브랜딩 프로젝트 주제는?', '시를 재해석한 칵테일 만들기', ['가상 아이돌 제작', '포스트휴먼 가구', '아이 정리 도구'], '세로쓰기 한글 시, 한옥 지붕 일러스트, 칵테일 잔 이미지가 나옵니다.')
];

export const BANK = Q;
export const CHAPTER_LIST = Object.entries(CHAPTERS).map(([k, v]) => ({ ch: Number(k), name: v }));
