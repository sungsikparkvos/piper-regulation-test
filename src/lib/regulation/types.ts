// ============================================================
// 파이퍼 대출진단 - 대출규제 타입 정의
// 2025년 12월말 기준 부동산 담보대출 규제
// ============================================================

// 차주 유형 (8종)
export type BorrowerType =
  | "household" // 가계 (개인)
  | "housing_rental_individual" // 주택임대업 개인사업자
  | "housing_rental_corporate" // 주택임대업 법인사업자
  | "housing_sales" // 주택매매업 사업자
  | "general_rental_individual" // 일반임대업 개인사업자
  | "general_rental_corporate" // 일반임대업 법인사업자
  | "realestate_construction" // 기타 부동산업/건설업
  | "general_business"; // 그외업종 사업자

// 담보부동산 유형 (5종)
export type PropertyType =
  | "housing_first" // 주택 - 생애최초구입 (가계 전용)
  | "housing_single" // 주택 - 1주택 (가계 전용)
  | "housing_additional" // 주택 - 추가주택 (가계 전용)
  | "housing_business" // 주택 - 사업자
  | "non_housing"; // 비주택

// 주택시가 (가계+주택+구입일 때만 적용)
export type HousingPrice =
  | "over_25" // 25억원 초과
  | "15_to_25" // 15억원 초과 ~ 25억원 이하
  | "under_15" // 15억원 이하
  | "not_applicable";

// 대출목적
export type LoanPurpose =
  | "purchase" // 구입
  | "non_purchase"; // 비구입 (생활안정자금, 운전자금 등)

// 지역1 - 가계 주택담보대출용 (5종)
export type RegionTypeHousing =
  | "metro_regulated_non_needy" // 수도권 규제지역 비서민실수요자
  | "metro_regulated_needy" // 수도권 규제지역 서민실수요자
  | "metro_non_regulated" // 수도권 비규제지역
  | "non_metro" // 비수도권
  | "not_applicable";

// 지역2 - 가계 비주택담보대출용 (2종)
export type RegionTypeNonHousing =
  | "land_transaction_permit" // 토지거래허가구역
  | "non_land_transaction" // 비토지거래허가구역
  | "not_applicable";

// 사업자 지역 구분 (간소화)
export type BusinessRegion =
  | "metro_regulated" // 수도권 규제지역
  | "metro_non_regulated" // 수도권 비규제지역
  | "non_metro" // 비수도권
  | "not_applicable";

// ============================================================
// Input / Output
// ============================================================

export interface RegulationInput {
  borrower: BorrowerType;
  property: PropertyType;
  housingPrice: HousingPrice;
  loanPurpose: LoanPurpose;
  regionHousing: RegionTypeHousing;
  regionNonHousing: RegionTypeNonHousing;
  businessRegion: BusinessRegion;
}

export type RegulationValue =
  | { type: "percent"; value: number; note?: string } // 예: 70%
  | { type: "amount"; value: number; unit: string } // 예: 6억원
  | { type: "ratio"; value: number } // 예: 1.25배
  | { type: "period"; value: string } // 예: "6개월이내"
  | { type: "restricted" } // 규제있음 (대출총량)
  | { type: "none" } // 규제없음
  | { type: "blocked" }; // LTV 0% → 대출 불가

export interface RegulationOutput {
  ltv: RegulationValue;
  loanLimit: RegulationValue;
  dti: RegulationValue;
  dsr: RegulationValue;
  rti: RegulationValue;
  moveIn: RegulationValue;
  totalLoanCap: RegulationValue;
}

// ============================================================
// UI용 라벨 타입
// ============================================================

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: string;
}
