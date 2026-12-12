// 반도체와 생성형 AI 디자인 · 주차별 핵심 요약 · 플래시카드 · 치트시트 · 학습 방법
export const EXAM = { at: '2026-12-13T09:30:00+09:00', label: '12/13(일) 09:30', scope: '9~14주차 (사운드 · 반도체 제약 · 영상 · 멀티모달 · 저작권 · 한계와 사례)' };

export const SUMMARY = [
  { ch: 9, title: '9주차 AI 사운드 생성', tag: 'MIDI · Suno/Udio · VAE/Transformer',
    points: [
      'MIDI = 연주 정보(명령값), 악기 교체 가능, DAW(Pro Tools) 세션 안에 저장. Audio = 음파, 교체 불가, Audio Files 폴더.',
      'Music AI는 구글 Magenta를 빼면 CV·NLP에 비해 덜 발전. 스펙트로그램(시간·주파수·색=세기) 신호 처리와 전처리가 어렵다.',
      'Suno: 가사 포함, MS Copilot·Bing AI 플러그인, 무료 하루 10곡, 한글 프롬프트. Udio: 딥마인드 출신, 40초, 가사 LLM + 음악 Diffusion.',
      'Riffusion = Stable diffusion + AUTOMATIC1111. Stable Audio(2022), Suno V3(2024.5).',
      '음성 처리: WAV 변환 → bit rate 맞춤 → FFT로 주파수 분리 → Melody scale → 스펙트로그램 array + 레이블링.',
      'MuseNet(OpenAI 2019): MIDI 학습, GPT-2 transformer, 10악기 4분, Chopin+Pink Panther. Jukebox(2020): raw audio. YuE: lyrics2song.',
      'Music VAE = 음악 DNA 요약, 압축·재구성, 잠재 공간, Interpolation, 블렌딩. Music Transformer = 기억력 작곡가, Self-Attention, 상대적 위치 인코딩, 5분 이상.',
      'Fugatto = NVIDIA (고양이+바흐). AudioLM = SoundStream(Acoustic) + w2v-BERT·k-means(Semantic). GSLM, HiFi-GAN(GAN), SoundStream(신경 오디오 코덱).',
      'TTS: ElevenLabs, Lovo.ai, Murf, Speechify(비디오 편집), VoxBox(올인원), Narakeet(100+ 언어·700 음성).'
    ],
    traps: ['MuseNet ≠ MusicLM (MuseNet은 MIDI + GPT-2)', 'Parti·Imagen은 구글 "이미지" AI', 'Udio는 OpenAI가 아니라 딥마인드 출신', 'Semantic tokens는 SoundStream이 아니라 w2v-BERT'] },
  { ch: 10, title: '10주차 하드웨어(반도체) 제약', tag: 'KV cache · HBM · 에이전트',
    points: [
      '모든 AI 알고리즘이 트랜스포머로 통일 중. "Attention Is All You Need"(2017, Vaswani).',
      'KV cache: 매번 재계산하지 않고 K·V를 저장해 재사용. HBM에 저장(DRAM은 너무 느림). 더 많은 고민 = 더 많은 메모리.',
      '피라미드: CPU/GPU → SRAM → HBM → DRAM → NAND Flash (위: 빠름, 아래: 쌈).',
      'Thinking model(Test-Time Compute), o1 = 초창기. GPQA o1 78.0 > 전문가 69.7.',
      'Context length↑ → KV cache↑ → HBM↑. "고작 22달러" → 새 창 유도. ChatGPT Auto 모드 = KV cache를 아끼려는 의지.',
      '전략: 사람처럼 대하기 → 맥락 공유 → 질문하기 → 생각할 시간. 긴 인사말 X, 명확한 지시 O, 새 창엔 요약 붙여 넣기.',
      'OpenAI 2033년 250GW(8년 125배), 1GW ≈ $50B, 핵발전소 ≈ 1GW, 카카오 안산 0.05GW, 한국 70GW, 총 ~$10,000B. 의문: 돈·칩·전력·구리.',
      'Prefill = Compute-Bound, Decode = Memory-Bound. Rubin CPX: Prefill DRAM / Decode HBM. ICMS: SSD로 G3.5(26년 1월). 오프로딩: 책상→책장→도서관.',
      '4대 메모리 동시 부족(30년 처음), D램 예약구매 2~3년치, SSD 1년치. DRAM 9개월 5배 AI-flation(25년 10월부터). Physical AI: DRAM 64~128GB, SSD 1~2TB.',
      '1분 영상 = 1000단어 텍스트의 20,000배. 에이전트 성공 = 모델 능력 + Context 저장. 0.95¹⁰ ≈ 0.6. MCP: M×N → M+N, 모듈화.'
    ],
    traps: ['Prefill/Decode의 Bound 반대로 외우지 않기', 'Rubin CPX: Decode에 HBM', 'ICMS는 G3.5 (SSD)', '카카오 안산은 0.05GW'] },
  { ch: 11, title: '11주차 AI 영상 생성 1', tag: 'LoRA · ComfyUI · 파운데이션 모델',
    points: [
      'Colab 링크: music_generation, ddsp timbre_transfer, Disco Diffusion, Deforum Stable Diffusion.',
      'Deforum animation_prompts: 0 red apple → 30 fruits → 60 trees → 90 leaves (프레임 번호), trending on Artstation.',
      'LoRA = Low-Rank Adaptation, 기존 모델에 새 피사체를 학습시키는 추가 학습 기법(계속 뽑기 문제 해결).',
      'web ui 기능: img2img / deforum / mov2mov.',
      'ComfyUI: 노드 기반 모듈식 GUI·백엔드, 코드 불필요, 비동기 큐, 변경 부분만 재실행, --lowvram(3GB 미만), --cpu, JSON 저장. 우클릭 추가, 더블클릭 검색, CTRL+드래그 다중선택, SHIFT+드래그 이동.',
      '텍스트 영상: Meta Text-to-Video, Imagen Video, Zeroscope, Runway(Gen-4.5), Kling, Luma Dream Machine, Pika/Kaiber/Haiper/Genmo, Sora, Hailuo(MINIMAX), Pollo.',
      'Synthesia(AI 아바타) · Vrew(자막·음성 변환) · Invideo AI · Movavi(소셜 미디어) · Pictory(쇼츠·블로그→영상) · Wisecut(일시 중지 제거·자막).',
      'Flow(Veo 3): 8초 영상, 오디오 포함, Imagen 4, Gemini 연동, 카메라 제어, 장면 빌더, Flow TV.',
      '파운데이션 모델: Goku-ByteDance, Sora-OpenAI(Diffusion Transformer 패치), Veo-DeepMind(4K), Qwen2.5-VL-Alibaba(1시간+), Nova-Amazon, NeMo-NVIDIA(자율주행), Wan2.1(오픈소스).',
      '일관성 7: 시간적 일관성 모델, 키프레임, 메모리, 장면 그래프, 다중 해상도, 피드백 루프, 도메인 특화. 인물 4: Midjourney 무드보드, IP-Adapter, KREA(3~50장), Hailuo(한 장).',
      'VLDM: T2I 위에 시간적 계층, Stable Diffusion 사용, 고정 인코더 + 비디오 인식 계층(광류 유사). DeepFaceLive(키아누 리브스), LivePortrait(모나리자).'
    ],
    traps: ['Goku는 OpenAI가 아니라 ByteDance', 'Hailuo는 사진 한 장, KREA는 3~50장', 'Pictory와 Vrew 특징 혼동 주의'] },
  { ch: 12, title: '12주차 AI 영상 생성 2', tag: '후처리 · 생성형 3D · 패러다임',
    points: [
      '후처리 3종: Upscaling(waifu2x, DBPN) / Denoising(GAN, 부엉이 눈 비교) / Interpolation(15→60fps, Flowframes). Topaz Labs.',
      'Autodesk Flow Studio = 전 Wonder Studio, 클라우드 3D 툴셋, 실사 → CG, Maya·Blender·Unreal·USD. 총 든 남자 → 노란 마네킹.',
      'Move One(move.ai): 폰 하나로 모션 캡처.',
      '생성형 3D: 모델링 → 형태 발생. "형태를 조형" → "형태가 발생하는 조건을 설정". 잠재공간·필드·확률 분포. "형태는 저장되는 것이 아니라 계산된다".',
      '역할: 제작자 → 선택자, 조형자 → 조건 설계자. 디자인 = 형태가 생성되는 시스템 설계. 형태의 디자인 → 세계 생성의 디자인.',
      'DreamFusion(NeRF), threestudio(11개 모델), Meshy, CSM(Cube), Hunyuan3D(Tencent), Hyper3D Rodin.',
      'Genie 2: 단일 이미지 → 키보드·마우스로 플레이 가능한 3D 월드 모델. Blender + AI Render, ComfyUI-Blender.',
      '패러다임: Generative Cinematography(잠재 공간 카메라), Neural Animation, NeRF & Gaussian Splatting(디지털 트윈), Augmented VFX(로토스코핑·트래킹 자동화), 포스트-리얼리티.',
      '요약: "실제를 모사하는 기술에서 가상을 실제처럼 직조하는 기술"로.'
    ],
    traps: ['Flowframes는 보간, waifu2x는 업스케일링', 'Wonder Studio → Flow Studio', '"저장 → 계산" 순서'] },
  { ch: 13, title: '13주차 멀티모달 · 저작권 · 태도', tag: 'MCP · 공정 이용 · 사례',
    points: [
      '멀티 모달: 두 개 이상의 모달리티 결합. 특징 3: 통합적 이해 / 상호 변환 / 맥락 강화. 멀티 모달 상호작용 = 대화·행위·공간 중심.',
      '토탈 솔루션: Krea, Kaiber, Higgsfield, Morphic, dzine, FLORA, OpusClip(10 viral clips), Lovart(design), Lovable(Web/dev).',
      'MCP: LLM과 외부 데이터·도구 통합 개방형 프로토콜, JSON-RPC 2.0, 보안 중심(명시적 승인), 개방성·안전성·실용성. Blender MCP(Connect to Claude), UnityMCP.',
      '공정 이용 4요소: 목적·성격 / 종류·용도 / 비중·중요성 / 시장·가치 영향. 대법원 97도2227: 영리적 교육은 자유이용 범위가 좁다.',
      '2008 남부지법: SBS 영화 3분 → 공정 이용 X, 1억 1천 청구 → 300만원. 2006 다음: 백두산 천지 31점 섬네일 → 정당 인용. 2007 문화관광부 개정안.',
      'AI 기본법 2026.1.22. 순수 AI 출력 = 저작권 없음(등록 불가), 인간 편집 부분만 등록. 워크플로우: 생성 → 약관 → 인간 편집 → 사용.',
      '사례: Coca-Cola Y3000(인간이 최종 결정), Heinz A.I. Ketchup(문화적 거울, DALL-E), The Irishman(디에이징).',
      '태도: 의사결정자, 관점 설계, 과정 소유, 윤리=작가성, 조합 설계, 속도보다 방향. 기술 사용자 → 선택자 → 질문자 → 책임자.'
    ],
    traps: ['순수 AI 출력물은 등록 불가', '2008 판결은 300만원', 'Lovart(design) vs Lovable(Web/dev)'] },
  { ch: 14, title: '14주차 AI 한계와 응용 사례', tag: '한계 3 · 응용 4 · 학생 프로젝트',
    points: [
      '생성형 AI = 확률 기반 예측 시스템, 의미 이해가 아닌 패턴 생성.',
      '한계 1: 이해하지 않는다(평균화 → 그럴듯함). 한계 2: 데이터 의존성과 편향. 한계 3: 부분은 잘, 전체 구조·시간 흐름은 약함.',
      '요약: 이해 X, 의도 X, 전체구조 X / 패턴생성 O, 부분적 결과 O. 한계를 없애려 하지 말고 전제로 설계.',
      '응용: ① 방향·아이디어 탐색 ② 작업 과정 설계 ③ 부분 Task 처리 ④ 전체 작업 통합(선택·조합·구조화·의미부여).',
      'AI는 판단하지 않는다, 책임지지 않는다, 선택은 인간의 몫.',
      '사례: ① Naver 클로바노트 팝업(Live Session·Workflow Station·Record Grove) ② Furniture for Post Human(sanho*, 캐릭터 60개 중 2개) ③ 아이를 위한 정리 도구 키트 ④ 가상 아이돌 BAUDUCE 101 ⑤ 시를 재해석한 칵테일.',
      '"AI는 답을 주는 존재가 아니라, 질문을 확장하는 도구다."'
    ],
    traps: ['한계를 "제거"가 아니라 "전제로 설계"', '예시 순서: 공간 → 가구 → 제품 → 아이돌 → 칵테일'] }
];

export const CARDS = [
  [9, 'MIDI vs Audio', 'MIDI: 연주 정보, 악기 교체 O, 세션 안 저장 / Audio: 음파, 교체 X, Audio Files 폴더'],
  [9, 'Suno 특징', '가사 포함, MS Copilot·Bing AI 플러그인, 무료 하루 10곡, 다국어'],
  [9, 'Udio 특징', '딥마인드 출신, 40초, 가사 LLM + 음악 Diffusion, Suno 경쟁자'],
  [9, 'MuseNet', 'OpenAI 2019, MIDI 학습, GPT-2 transformer, 10악기 4분, Chopin+Pink Panther'],
  [9, 'Music VAE', '음악 DNA 요약 전문가, 압축·재구성, 잠재 공간, Interpolation, 블렌딩'],
  [9, 'Music Transformer', '기억력 좋은 작곡가, Self-Attention, 상대적 위치 인코딩, 5분 이상'],
  [9, 'AudioLM 토큰', 'SoundStream → Acoustic / w2v-BERT + k-means → Semantic'],
  [9, 'Fugatto', 'NVIDIA, Foundational Generative Audio Transformer Opus 1, ComposableART'],
  [9, 'Narakeet', '100개 이상 언어, 700개 음성 TTS'],
  [10, 'KV cache', '재계산 없이 K·V 저장, HBM에 저장 (DRAM은 느림)'],
  [10, '메모리 피라미드', 'CPU/GPU → SRAM → HBM → DRAM → NAND Flash'],
  [10, 'Prefill / Decode', 'Prefill = Compute-Bound / Decode = Memory-Bound'],
  [10, 'Rubin CPX', 'Prefill = 일반 DRAM, Decode = HBM (분리 전략)'],
  [10, 'ICMS', 'NVIDIA, NAND Flash(SSD)로 G3.5, 26년 1월'],
  [10, 'OpenAI 계획 숫자', '2033년 250GW, 1GW≈$50B, 핵발전소≈1GW, 카카오 0.05GW, 한국 70GW'],
  [10, 'AI-flation', 'DRAM 9개월 ~5배, 25년 10월부터 상승'],
  [10, 'Physical AI', '로봇·자율주행차 한 대당 DRAM 64~128GB, SSD 1~2TB'],
  [10, '에이전트 성공확률', '(0.95)ⁿ, 0.95¹⁰ ≈ 0.6'],
  [10, 'MCP 효과', 'M×N → M+N, 에이전트 모듈화'],
  [11, 'LoRA', 'Low-Rank Adaptation, 추가 학습 기법'],
  [11, 'ComfyUI 옵션', '--lowvram (3GB 미만), --cpu, JSON 워크플로우'],
  [11, 'web ui 3기능', 'img2img / deforum / mov2mov'],
  [11, 'Flow (Veo 3)', '8초 영상, 오디오 포함, Imagen 4, 카메라 제어'],
  [11, '파운데이션 모델 개발사', 'Goku-ByteDance, Sora-OpenAI, Veo-DeepMind, Qwen-Alibaba, Nova-Amazon, NeMo-NVIDIA'],
  [11, '인물 일관성 4', 'Midjourney 무드보드 / IP-Adapter / KREA 3~50장 / Hailuo 한 장'],
  [12, '후처리 3종', 'Upscaling(waifu2x) / Denoising / Interpolation(Flowframes)'],
  [12, 'Flow Studio', '전 Wonder Studio, 실사→CG, Maya·Blender·Unreal·USD'],
  [12, '생성형 3D 핵심', '형태는 저장되는 것이 아니라 계산된다'],
  [12, '역할 변화', '제작자 → 선택자, 조형자 → 조건 설계자'],
  [12, 'threestudio', '3D 생성 모델 11가지 모음'],
  [12, 'Genie 2', '이미지 하나로 키보드·마우스로 플레이 가능한 3D 월드 모델'],
  [13, '멀티모달 특징 3', '통합적 이해 / 상호 변환 / 맥락 강화'],
  [13, 'MCP 통신', 'JSON-RPC 2.0, 명시적 승인, 개방성·안전성·실용성'],
  [13, '공정 이용 4요소', '목적·성격 / 종류·용도 / 비중·중요성 / 시장·가치 영향'],
  [13, '2008 SBS 판결', '영화 3분 인용, 공정 이용 X, 1억1천 청구 → 300만원'],
  [13, '순수 AI 출력물', '저작권 없음(등록 불가), 인간 편집 부분만 등록'],
  [13, 'Heinz 캠페인', 'A.I. Ketchup, AI = 문화적 거울, DALL-E'],
  [13, '창작자 변화', '기술 사용자 → 선택자 → 질문자 → 책임자'],
  [14, '한계 요약', '이해 X 의도 X 전체구조 X / 패턴생성 O 부분결과 O'],
  [14, '응용 4단계', '방향 탐색 / 과정 설계 / 부분 Task / 전체 통합'],
  [14, '마지막 문장', 'AI는 답을 주는 존재가 아니라, 질문을 확장하는 도구다']
].map(([ch, front, back], i) => ({ id: `card-${String(i + 1).padStart(2, '0')}`, ch, front, back }));

export const CHEAT = [
  { title: '9주차 사운드', rows: ['MIDI=연주 정보·악기 교체 O / Audio=음파', 'Suno: Copilot·Bing, 하루 10곡 / Udio: 딥마인드, 40초, LLM+Diffusion', 'VAE=DNA·블렌딩 / Transformer=기억·5분+', 'AudioLM: SoundStream(Acoustic) + w2v-BERT(Semantic)', 'Fugatto=NVIDIA · Narakeet=700음성'] },
  { title: '10주차 반도체', rows: ['KV cache → HBM', 'CPU/GPU→SRAM→HBM→DRAM→NAND', 'Prefill=Compute / Decode=Memory', 'Rubin CPX: Prefill DRAM, Decode HBM · ICMS G3.5', '250GW · $50B/GW · 0.05GW · 70GW · 5배 · 20,000배 · 0.95¹⁰≈0.6 · M×N→M+N'] },
  { title: '11주차 영상 1', rows: ['LoRA=Low-Rank Adaptation', 'img2img/deforum/mov2mov · ComfyUI --lowvram', 'Flow 8초 · Goku=ByteDance · Sora=Diffusion Transformer', '일관성 7 · 인물 4(Hailuo 한 장)'] },
  { title: '12주차 영상 2', rows: ['Upscaling/Denoising/Interpolation', 'Flow Studio = 전 Wonder Studio', '형태는 저장 X 계산 O · 제작자→선택자', 'threestudio 11 · Genie 2 · NeRF & Gaussian Splatting'] },
  { title: '13주차 멀티모달·저작권', rows: ['통합적 이해·상호 변환·맥락 강화', 'MCP: JSON-RPC 2.0', '공정 이용 4요소 · 2008 300만원 · 2006 다음 정당', 'AI 기본법 2026.1.22 · 순수 AI 출력 등록 불가', 'Coca-Cola Y3000 · Heinz 문화적 거울 · Irishman 디에이징'] },
  { title: '14주차 한계·사례', rows: ['확률 기반 예측 시스템', '이해X 의도X 전체구조X / 패턴O 부분O', '응용: 방향·과정·부분·통합', 'AI는 질문을 확장하는 도구'] }
];

export const METHOD = {
  principles: [
    ['PPT 그대로', '시험은 PPT 표현과 사진 예시가 그대로 나옵니다. 해설의 원문 키워드를 그대로 외우세요.'],
    ['문제은행으로 꺼내기', '읽기보다 문제를 먼저 풀고, 틀린 문제의 해설만 읽으세요.'],
    ['숫자·이름은 카드로', '개발사·숫자(250GW, 0.95¹⁰ 등)는 플래시카드로 반복하세요.']
  ],
  cycle: ['① 치트시트 3분', '② 주차별 문제 10문제', '③ 오답 해설 읽기', '④ 헷갈려요 카드만 다시'],
  plan: [['시험 당일 아침', '치트시트 → 전체 문제은행 → 오답만 다시 → 헷갈려요 카드']],
  exam: ['시험: 12/13(일) 09:30 · 범위 9~14주차', '문제 수가 많으니 시간 배분에 주의하세요.']
};
