# 대출규제 엔진 상세 스펙 (SPEC.md)

## 1. 타입 정의

### 1.1. Input 타입

```typescript
// 차주 유형 (8종)
type BorrowerType =
  | "household"                    // 가계 (개인)
  | "housing_rental_individual"    // 주택임대업 개인사업자
  | "housing_rental_corporate"     // 주택임대업 법인사업자
  | "housing_sales"                // 주택매매업 사업자
  | "general_rental_individual"    // 일반임대업 개인사업자
  | "general_rental_corporate"     // 일반임대업 법인사업자
  | "realestate_construction"      // 기타 부동산업/건설업
  | "general_business";            // 그외업종 사업자

// 담보부동산 유형 (5종)
type PropertyType =
  | "housing_first"        // 주택 - 생애최초구입 (가계 전용)
  | "housing_single"       // 주택 - 1주택 (가계 전용)
  | "housing_additional"   // 주택 - 추가주택 (가계 전용)
  | "housing_business"     // 주택 - 사업자
  | "non_housing";         // 비주택

// 주택시가 (가계+주택+구입일 때만 적용)
type HousingPrice =
  | "over_25"      // 25억원 초과
  | "15_to_25"     // 15억원 초과 ~ 25억원 이하
  | "under_15"     // 15억원 이하
  | "not_applicable";

// 대출목적
type LoanPurpose =
  | "purchase"       // 구입
  | "non_purchase";  // 비구입 (생활안정자금, 운전자금 등)

// 지역1 - 가계 주택담보대출용 (5종)
type RegionTypeHousing =
  | "metro_regulated_non_needy"   // 수도권 규제지역 비서민실수요자
  | "metro_regulated_needy"       // 수도권 규제지역 서민실수요자
  | "metro_non_regulated"         // 수도권 비규제지역
  | "non_metro"                   // 비수도권
  | "not_applicable";

// 지역2 - 가계 비주택담보대출용 (2종)
type RegionTypeNonHousing =
  | "land_transaction_permit"     // 토지거래허가구역
  | "non_land_transaction"        // 비토지거래허가구역
  | "not_applicable";

// 사업자 지역 구분 (간소화)
type BusinessRegion =
  | "metro_regulated"     // 수도권 규제지역
  | "metro_non_regulated" // 수도권 비규제지역
  | "non_metro"           // 비수도권
  | "not_applicable";

interface RegulationInput {
  borrower: BorrowerType;
  property: PropertyType;
  housingPrice: HousingPrice;
  loanPurpose: LoanPurpose;
  regionHousing: RegionTypeHousing;
  regionNonHousing: RegionTypeNonHousing;
  businessRegion: BusinessRegion;
}
```

### 1.2. Output 타입

```typescript
interface RegulationOutput {
  ltv: RegulationValue;          // LTV (%)
  loanLimit: RegulationValue;    // 대출한도 (억원)
  dti: RegulationValue;          // DTI (%)
  dsr: RegulationValue;          // DSR (%)
  rti: RegulationValue;          // RTI (배수)
  moveIn: RegulationValue;       // 전입의무
  totalLoanCap: RegulationValue; // 대출총량규제
}

type RegulationValue =
  | { type: "percent"; value: number; note?: string }     // 예: 70%
  | { type: "amount"; value: number; unit: string }       // 예: 6억원
  | { type: "ratio"; value: number }                      // 예: 1.25배
  | { type: "period"; value: string }                     // 예: "6개월이내"
  | { type: "restricted" }                                // 규제있음 (대출총량)
  | { type: "none" }                                      // 규제없음
  | { type: "blocked" };                                  // LTV 0% → 대출 불가
```

---

## 2. 39개 케이스 전체 정의

### 케이스 번호 규칙
- H: 가계(Household), NM: 비수도권, MNR: 수도권비규제, MR: 수도권규제비서민, MS: 수도권규제서민
- NH: 가계 비주택(Non-Housing)
- B: 사업자(Business)

---

### 2.1. 비수도권 가계 주택 (H-NM-1~3)

| # | 차주 | 부동산 | 시가 | 목적 | 지역1 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|------|-------|-----|---------|-----|-----|-----|------|------|
| H-NM-1 | 가계 | 생애최초 | - | 구입/비구입 | 비수도권 | 80% | 6억 | 없음 | 40% | 없음 | 없음 | 없음 |
| H-NM-2 | 가계 | 1주택 | - | 구입/비구입 | 비수도권 | 70% | 없음 | 없음 | 40% | 없음 | 없음 | 없음 |
| H-NM-3 | 가계 | 추가주택 | - | 구입/비구입 | 비수도권 | 60% | 없음 | 없음 | 40% | 없음 | 없음 | 없음 |

### 2.2. 수도권 비규제지역 가계 주택 (H-MNR-1~5)

| # | 차주 | 부동산 | 시가 | 목적 | 지역1 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|------|-------|-----|---------|-----|-----|-----|------|------|
| H-MNR-1 | 가계 | 1주택 | - | 비구입 | 수도권비규제 | 70% | 1억 | 없음 | 40% | 없음 | 없음 | 없음 |
| H-MNR-2 | 가계 | 생애최초/1주택 | ≤15억 | 구입 | 수도권비규제 | 70% | 6억 | 없음 | 40% | 없음 | 6개월 | 없음 |
| H-MNR-3 | 가계 | 생애최초/1주택 | 15~25억 | 구입 | 수도권비규제 | 70% | 4억 | 없음 | 40% | 없음 | 6개월 | 없음 |
| H-MNR-4 | 가계 | 생애최초/1주택 | >25억 | 구입 | 수도권비규제 | 70% | 2억 | 없음 | 40% | 없음 | 6개월 | 없음 |
| H-MNR-5 | 가계 | 추가주택 | - | 구입/비구입 | 수도권비규제 | **0%** | - | - | - | - | - | - |

### 2.3. 수도권 규제지역 비서민실수요자 가계 주택 (H-MR-1~8)

| # | 차주 | 부동산 | 시가 | 목적 | 지역1 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|------|-------|-----|---------|-----|-----|-----|------|------|
| H-MR-1 | 가계 | 1주택 | - | 비구입 | 규제/비서민 | 40% | 1억 | 40%* | 40% | 없음 | 없음 | 없음 |
| H-MR-2 | 가계 | 1주택 | ≤15억 | 구입 | 규제/비서민 | 40% | 6억 | 40%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-3 | 가계 | 1주택 | 15~25억 | 구입 | 규제/비서민 | 40% | 4억 | 40%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-4 | 가계 | 1주택 | >25억 | 구입 | 규제/비서민 | 40% | 2억 | 40%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-5 | 가계 | 생애최초 | ≤15억 | 구입 | 규제/비서민 | 70% | 6억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-6 | 가계 | 생애최초 | 15~25억 | 구입 | 규제/비서민 | 70% | 4억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-7 | 가계 | 생애최초 | >25억 | 구입 | 규제/비서민 | 70% | 2억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MR-8 | 가계 | 추가주택 | - | 구입/비구입 | 규제/비서민 | **0%** | - | - | - | - | - | - |

> *DTI: 아파트에만 적용

### 2.4. 수도권 규제지역 서민실수요자 가계 주택 (H-MS-1~5)

| # | 차주 | 부동산 | 시가 | 목적 | 지역1 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|------|-------|-----|---------|-----|-----|-----|------|------|
| H-MS-1 | 가계 | 1주택 | - | 비구입 | 규제/서민 | 60% | 1억 | 60%* | 40% | 없음 | 없음 | 없음 |
| H-MS-2 | 가계 | 1주택/생애최초 | ≤15억 | 구입 | 규제/서민 | 60% | 6억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MS-3 | 가계 | 1주택/생애최초 | 15~25억 | 구입 | 규제/서민 | 60% | 4억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MS-4 | 가계 | 1주택/생애최초 | >25억 | 구입 | 규제/서민 | 60% | 2억 | 60%* | 40% | 없음 | 6개월 | 없음 |
| H-MS-5 | 가계 | 추가주택 | - | 구입/비구입 | 규제/서민 | **0%** | - | - | - | - | - | - |

> *DTI: 아파트에만 적용

### 2.5. 가계 비주택 (NH-1~2)

| # | 차주 | 부동산 | 목적 | 지역2 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|-------|-----|---------|-----|-----|-----|------|------|
| NH-1 | 가계 | 비주택 | 구입/비구입 | 비토지거래허가 | 70% | 없음 | 없음 | 40% | 없음 | 없음 | 없음 |
| NH-2 | 가계 | 비주택 | 구입/비구입 | 토지거래허가 | 40% | 없음 | 없음 | 40% | 없음 | 없음 | 없음 |

### 2.6. 사업자 (B-1~11)

| # | 차주 | 부동산 | 지역 | LTV | 대출한도 | DTI | DSR | RTI | 전입 | 총량 |
|---|------|--------|------|-----|---------|-----|-----|-----|------|------|
| B-1 | 주택매매업 | 주택 | 비수도권 | 60% | 없음 | 없음 | 없음 | 없음 | 없음 | **있음** |
| B-2 | 주택매매업 | 주택 | 수도권 | **0%** | - | - | - | - | - | - |
| B-3 | 주택임대(개인) | 주택 | 비수도권 | 60% | 없음 | 없음 | 없음 | 1.25 | 없음 | **있음** |
| B-4 | 주택임대(개인) | 주택 | 수도권 | **0%** | - | - | - | - | - | - |
| B-5 | 주택임대(법인) | 주택 | 비수도권 | 60% | 없음 | 없음 | 없음 | 없음 | 없음 | **있음** |
| B-6 | 주택임대(법인) | 주택 | 수도권 | **0%** | - | - | - | - | - | - |
| B-7 | 비주택임대(개인) | 비주택 | 전체 | 없음 | 없음 | 없음 | 없음 | 1.5 | 없음 | **있음** |
| B-8 | 비주택임대(법인) | 비주택 | 전체 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 | **있음** |
| B-9 | 기타부동산/건설 또는 일반 | 주택 | 수도권규제 + 구입 | **0%** | - | - | - | - | - | - |
| B-10 | 기타부동산/건설 | 주택/비주택 | 비규제/비수도권 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 | **있음** |
| B-11 | 일반업종 | 주택/비주택 | 비규제/비수도권 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 |

---

## 3. 조건부 UI 흐름

사용자의 선택에 따라 다음 단계에서 보이는 선택지가 달라진다.

```
Step 1: 차주 유형 선택 (8종, 항상 표시)
  │
  ├─ "가계" 선택 시 →
  │   Step 2: 담보부동산 유형 (생애최초/1주택/추가주택/비주택)
  │     │
  │     ├─ "주택" 계열 선택 시 →
  │     │   Step 3: 대출목적 (구입/비구입)
  │     │     │
  │     │     ├─ "구입" 선택 시 →
  │     │     │   Step 4: 주택시가 (≤15억/15~25억/>25억)
  │     │     │   Step 5: 지역1 (규제비서민/규제서민/비규제/비수도권)
  │     │     │
  │     │     └─ "비구입" 선택 시 →
  │     │         Step 5: 지역1 (규제비서민/규제서민/비규제/비수도권)
  │     │         ※ 주택시가 스킵
  │     │
  │     └─ "비주택" 선택 시 →
  │         Step 3: 대출목적 (구입/비구입) - 결과에 영향 없지만 UX상 표시
  │         Step 4: 지역2 (토지거래허가/비토지거래허가)
  │         ※ 주택시가, 지역1 스킵
  │
  └─ "사업자" 계열 선택 시 →
      Step 2: 담보부동산 유형 (주택(사업자)/비주택)
        ※ 차주 유형에 따라 부동산 선택지가 자동 결정되는 경우도 있음
        │   (일반임대업 → 비주택만, 주택임대업/매매업 → 주택만)
        │
        Step 3: 대출목적 (구입/비구입)
        Step 4: 지역 (수도권규제/수도권비규제/비수도권)
        ※ 주택시가, 지역1, 지역2 스킵
```

---

## 4. 결과 화면 Output

각 규제 항목을 카드 형태로 표시한다.

```
┌─────────────────────────────────────┐
│  📊 대출규제 진단 결과               │
│                                     │
│  ┌─────────┐  ┌─────────┐          │
│  │ LTV     │  │ 대출한도 │          │
│  │  70%    │  │  6억원   │          │
│  └─────────┘  └─────────┘          │
│  ┌─────────┐  ┌─────────┐          │
│  │ DTI     │  │ DSR     │          │
│  │ 규제없음 │  │  40%    │          │
│  └─────────┘  └─────────┘          │
│  ┌─────────┐  ┌─────────┐          │
│  │ RTI     │  │ 전입의무 │          │
│  │ 규제없음 │  │ 6개월내  │          │
│  └─────────┘  └─────────┘          │
│  ┌──────────────────────┐          │
│  │ 대출총량규제: 규제없음 │          │
│  └──────────────────────┘          │
│                                     │
│  📋 판정 근거                       │
│  차주: 가계 | 부동산: 1주택          │
│  시가: 15억 이하 | 목적: 구입        │
│  지역: 수도권 비규제지역             │
│                                     │
│  ⚠️ 본 진단은 참고용이며 실제       │
│  금융기관 대출 조건과 다를 수 있습니다│
└─────────────────────────────────────┘
```

LTV가 0% (대출불가)인 경우:

```
┌─────────────────────────────────────┐
│  🚫 대출규제 진단 결과               │
│                                     │
│  해당 조건에서는 부동산 담보대출이    │
│  불가합니다.                         │
│                                     │
│  📋 판정 근거                       │
│  차주: 가계 | 부동산: 추가주택        │
│  지역: 수도권 규제지역               │
│                                     │
│  LTV 0% 적용으로 대출 취급이        │
│  제한됩니다.                         │
└─────────────────────────────────────┘
```

---

## 5. 규제지역 상수 데이터

```typescript
// 투기지역
const SPECULATION_AREAS = ["서울시 강남구", "서울시 서초구", "서울시 송파구", "서울시 용산구"];

// 투기과열지구/조정대상지역 (투기지역 포함하여 규제지역 전체)
const REGULATED_AREAS = [
  "서울시 전체",
  "과천시", "광명시",
  "성남시 분당구", "성남시 수정구", "성남시 중원구",
  "수원시 영통구", "수원시 장안구", "수원시 팔달구",
  "안양시 동안구", "용인시 수지구", "의왕시", "하남시"
];

// 서민실수요자 요건
const NEEDY_REQUIREMENTS = {
  speculation: { maxIncome: 9000, maxPrice: 90000, mustBeNonOwner: true },
  overheated: { maxIncome: 9000, maxPrice: 80000, mustBeNonOwner: true }
};
// ※ 소득/가격 단위: 만원
```

---

## 6. 테스트 케이스 (engine.test.ts)

39개 전체 케이스에 대한 테스트를 작성한다. 예시:

```typescript
describe("RegulationEngine", () => {
  // 비수도권 가계 주택
  test("H-NM-1: 가계 생애최초 비수도권", () => {
    const result = evaluate({
      borrower: "household",
      property: "housing_first",
      housingPrice: "not_applicable",
      loanPurpose: "purchase",
      regionHousing: "non_metro",
      regionNonHousing: "not_applicable",
      businessRegion: "not_applicable",
    });
    expect(result.ltv).toEqual({ type: "percent", value: 80 });
    expect(result.loanLimit).toEqual({ type: "amount", value: 6, unit: "억원" });
    expect(result.dti).toEqual({ type: "none" });
    expect(result.dsr).toEqual({ type: "percent", value: 40 });
    expect(result.rti).toEqual({ type: "none" });
    expect(result.moveIn).toEqual({ type: "none" });
    expect(result.totalLoanCap).toEqual({ type: "none" });
  });

  // LTV 0% (대출불가) 케이스
  test("H-MNR-5: 가계 추가주택 수도권비규제 → 대출불가", () => {
    const result = evaluate({
      borrower: "household",
      property: "housing_additional",
      housingPrice: "not_applicable",
      loanPurpose: "purchase",
      regionHousing: "metro_non_regulated",
      regionNonHousing: "not_applicable",
      businessRegion: "not_applicable",
    });
    expect(result.ltv).toEqual({ type: "blocked" });
  });

  // 사업자 케이스
  test("B-3: 주택임대 개인사업자 비수도권", () => {
    const result = evaluate({
      borrower: "housing_rental_individual",
      property: "housing_business",
      housingPrice: "not_applicable",
      loanPurpose: "purchase",
      regionHousing: "not_applicable",
      regionNonHousing: "not_applicable",
      businessRegion: "non_metro",
    });
    expect(result.ltv).toEqual({ type: "percent", value: 60 });
    expect(result.rti).toEqual({ type: "ratio", value: 1.25 });
    expect(result.totalLoanCap).toEqual({ type: "restricted" });
  });

  // ... 나머지 36개 케이스
});
```
