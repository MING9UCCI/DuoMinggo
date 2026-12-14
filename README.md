# DuoMinggo

듀오링고 방식으로 시험을 준비하는 정적 웹 학습 사이트입니다. 개념을 짧게 배우고 바로 문제로 확인하며, 틀린 문제는 다시 풀어 익힙니다. 빌드 과정 없이 GitHub Pages에 배포됩니다.

**Live:** https://ming9ucci.github.io/DuoMinggo/

## Subjects

| 과목 | 경로 | 범위 | 문항 | 플래시카드 |
|---|---|---|---|---|
| 인공지능 | `ai/` | Chapter 7·8·10–17 | 131 (계산형 38) | 70 |
| 생성형AI의 활용전략 | `genai/` | 제5·6·7장 | 100 (모의 75 + 교재 25) | 40 |
| 반도체와 생성형 AI 디자인 | `semi/` | 9–14주차 | 100 | 41 |

## Features

- **학습 경로** — 개념 카드 → 문제 → 즉시 피드백으로 이어지는 레슨. 하트, XP, 콤보, 연속 학습일, 일일 목표를 지원하고, 틀린 문제는 레슨 끝에 다시 나옵니다. 단원마다 총복습과 오답 복습이 있습니다.
- **문제은행** — 객관식·OX·단답형. 챕터와 유형으로 범위를 지정할 수 있으며 정답 확인 즉시 해설과 출처를 보여 줍니다.
- **선택지 변형 대응** — 보기 순서를 매번 섞고, 해설 속 ①–④ 번호를 화면 순서에 맞게 자동으로 바꿉니다.
- **계산형 응용 문제** — 틀린 계산 문제를 숫자만 바꿔 다시 출제합니다 (생성기 38종 이상).
- **단답형 자동 채점** — 띄어쓰기, 대소문자, 문장 부호를 무시하고 동의어 목록과 비교합니다. 막히면 보기 선택으로 전환할 수 있습니다.
- **복습 도구** — 챕터 요약, 플래시카드, 시험 직전용 치트시트, 오답 도감, 풀이 기록을 제공합니다.
- **인쇄** — 문제지(빠른 정답표 포함)와 해설지를 PDF로 저장할 수 있습니다.
- **기타** — 타이머, 효과음, 음성 읽기(Web Speech API), 오프라인 캐시(Service Worker)를 지원합니다. 학습 기록은 브라우저 `localStorage`에 과목별로 저장합니다.

## Project Structure

```
.
├── index.html, hub.js     # 과목 선택 화면
├── learn.js               # 학습 경로 (공통)
├── engine.js              # 셔플, 채점, 해설 번호 변환 (공통)
├── variants.js            # 계산형 문제 생성기 (공통)
├── print.js               # 문제지·해설지 인쇄 (공통)
├── style.css, sw.js, manifest.webmanifest
├── ai/ · genai/ · semi/   # 과목별 폴더
│   ├── index.html
│   ├── app.js             # 화면과 상태
│   ├── bank.js            # 문제은행
│   └── study.js           # 요약, 카드, 치트시트, 학습 방법, 레슨(선택)
└── tests/
```

## Getting Started

```bash
npm start   # http://localhost:4173
npm test    # 문제 데이터와 생성기 검증 (node:test)
```

Node.js 18 이상과 Python 3이 필요합니다. 런타임 의존성은 없습니다.

## Adding a Subject

1. 기존 과목 폴더를 복사해 `bank.js`와 `study.js`의 데이터를 바꿉니다.
2. `app.js`의 저장 키(`KEY`)와 화면 문구를 수정합니다.
3. `hub.js`의 `SUBJECTS`에 항목을 추가합니다.
4. `tests/`에 데이터 검증 테스트를 추가합니다.

`study.js`에서 `LESSONS`를 내보내면 직접 구성한 레슨을 사용하고, 내보내지 않으면 챕터 요약과 문제은행으로 레슨을 자동 구성합니다.

### Question Schema

```js
{
  id: 'g5-m01', ch: 5, chapter: '5장 창업 업종분석',
  type: 'mc',                 // 'mc' | 'ox' | 'short'
  question: '...', options: ['...'], answer: '...',
  aliases: [],                // 단답형 허용 답안
  explanation: '...', source: '...',
  gen: 'perceptronZ',         // 선택: 계산형 생성기 이름
  pdf: 'https://...#page=42'  // 선택: 출처 PDF 링크
}
```

## Disclaimer

강의자료를 바탕으로 직접 구성한 연습용 문제이며, 실제 시험의 문항이나 범위를 보장하지 않습니다.
