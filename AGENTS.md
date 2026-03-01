# 파이퍼 대출진단 - 대출규제 (Piper Loan Regulation Checker)

## 프로젝트 개요

대한민국 2025년 12월말 기준 부동산 담보대출 규제 진단 서비스의 MVP.
사용자가 차주 유형, 담보부동산 유형, 주택시가, 대출목적, 지역을 선택하면 → 해당하는 대출규제(LTV, 대출한도, DTI, DSR, RTI, 전입의무, 대출총량규제)를 출력한다.

- **제공**: 공간의가치 주식회사 & 프라임감정평가법인 주식회사
- **참고 서비스**: https://piper.loan
- **Figma**: https://www.figma.com/design/Hen5L2oak7OiRpkDu2Ugkr/
- **규제 매칭 스프레드시트**: https://docs.google.com/spreadsheets/d/1YmEEhA2CQS0m3dSnybGFp5pJkzJjLoczlSn85Z7exGM/

## 기술 스택

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState/useReducer)
- **배포**: Vercel

## 디렉토리 구조

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # 랜딩 or 리디렉트
│   └── regulation/
│       ├── page.tsx                # 대출규제 진단 메인 페이지
│       └── result/
│           └── page.tsx            # 결과 페이지
├── components/
│   └── regulation/
│       ├── BorrowerSelector.tsx    # 차주 유형 선택
│       ├── PropertySelector.tsx    # 담보부동산 유형 선택
│       ├── PriceSelector.tsx       # 주택시가 선택
│       ├── PurposeSelector.tsx     # 대출목적 선택
│       ├── RegionSelector.tsx      # 지역 선택 (지역1 + 지역2)
│       ├── RegulationResult.tsx    # 규제 결과 카드
│       └── StepProgress.tsx        # 진행 상태 표시
├── lib/
│   └── regulation/
│       ├── engine.ts               # 핵심 규제 판정 로직 (39개 케이스)
│       ├── types.ts                # 타입 정의
│       └── constants.ts            # 규제지역, 토지거래허가구역 등 상수
└── __tests__/
    └── regulation/
        └── engine.test.ts          # 39개 케이스 전수 테스트
```

## 핵심 규칙

1. **규제 엔진(`engine.ts`)이 가장 중요하다** - 순수 함수로 구현. UI와 완전히 분리.
2. **39개 케이스 전수 테스트 필수** - 스프레드시트와 1:1 대응하는 테스트 작성.
3. **조건부 UI** - 차주 유형에 따라 보이는 선택지가 달라짐 (예: 주택시가는 가계+구입+주택일 때만).
4. **한국어 UI** - 모든 라벨, 설명, 결과를 한국어로 표시.
5. **법적 고지 필수** - "실제 금융기관 대출 조건과 다를 수 있습니다" 면책 문구 포함.

## 상세 스펙

`docs/SPEC.md` 참조 - Input/Output 매칭 알고리즘의 39개 전체 케이스 정의 포함.
