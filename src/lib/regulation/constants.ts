// ============================================================
// 파이퍼 대출진단 - 상수 데이터
// 2025년 12월말 기준
// ============================================================

import type {
  BorrowerType,
  PropertyType,
  HousingPrice,
  LoanPurpose,
  RegionTypeHousing,
  RegionTypeNonHousing,
  BusinessRegion,
  SelectOption,
} from "./types";

// ============================================================
// 규제지역 상수
// ============================================================

/** 투기지역 */
export const SPECULATION_AREAS = [
  "서울시 강남구",
  "서울시 서초구",
  "서울시 송파구",
  "서울시 용산구",
];

/** 투기과열지구/조정대상지역 (투기지역 포함하여 규제지역 전체) */
export const REGULATED_AREAS = [
  "서울시 전체",
  "과천시",
  "광명시",
  "성남시 분당구",
  "성남시 수정구",
  "성남시 중원구",
  "수원시 영통구",
  "수원시 장안구",
  "수원시 팔달구",
  "안양시 동안구",
  "용인시 수지구",
  "의왕시",
  "하남시",
];

/** 토지거래허가구역 (2025년 12월 기준) */
export const LAND_TRANSACTION_PERMIT_AREAS = [
  "서울시 강남구",
  "서울시 서초구",
  "서울시 송파구",
  "서울시 용산구",
];

/** 수도권 판별용 시/도 키워드 */
export const METRO_CITIES = [
  "서울",
  "인천",
  "경기",
  "과천",
  "광명",
  "성남",
  "수원",
  "안양",
  "용인",
  "의왕",
  "하남",
  "고양",
  "남양주",
  "의정부",
  "파주",
  "김포",
  "구리",
  "시흥",
  "안산",
  "화성",
  "평택",
  "양주",
  "동두천",
  "이천",
  "여주",
  "포천",
  "가평",
  "양평",
  "부천",
  "군포",
  "오산",
  "안성",
  "연천",
];

/** 서민실수요자 요건 (소득/가격 단위: 만원) */
export const NEEDY_REQUIREMENTS = {
  speculation: { maxIncome: 9000, maxPrice: 90000, mustBeNonOwner: true },
  overheated: { maxIncome: 9000, maxPrice: 80000, mustBeNonOwner: true },
};

// ============================================================
// UI 선택지 라벨
// ============================================================

export const BORROWER_OPTIONS: SelectOption<BorrowerType>[] = [
  {
    value: "household",
    label: "가계 (개인)",
    description: "개인 명의로 주택담보대출을 받는 경우",
    icon: "👤",
  },
  {
    value: "housing_rental_individual",
    label: "주택임대업 개인사업자",
    description: "주택임대업을 영위하는 개인사업자",
    icon: "🏘️",
  },
  {
    value: "housing_rental_corporate",
    label: "주택임대업 법인사업자",
    description: "주택임대업을 영위하는 법인",
    icon: "🏢",
  },
  {
    value: "housing_sales",
    label: "주택매매업 사업자",
    description: "주택매매업을 영위하는 사업자",
    icon: "🏪",
  },
  {
    value: "general_rental_individual",
    label: "일반임대업 개인사업자",
    description: "비주택 임대업을 영위하는 개인사업자",
    icon: "🏬",
  },
  {
    value: "general_rental_corporate",
    label: "일반임대업 법인사업자",
    description: "비주택 임대업을 영위하는 법인",
    icon: "🏛️",
  },
  {
    value: "realestate_construction",
    label: "기타 부동산업/건설업",
    description: "부동산업 또는 건설업을 영위하는 사업자",
    icon: "🏗️",
  },
  {
    value: "general_business",
    label: "그 외 업종 사업자",
    description: "위에 해당하지 않는 일반 사업자",
    icon: "💼",
  },
];

export const PROPERTY_OPTIONS_HOUSEHOLD: SelectOption<PropertyType>[] = [
  {
    value: "housing_first",
    label: "주택 - 생애최초구입",
    description: "생애 최초로 주택을 구입하는 경우",
    icon: "🏠",
  },
  {
    value: "housing_single",
    label: "주택 - 1주택",
    description: "본인 명의 주택이 없거나 1주택인 경우",
    icon: "🏡",
  },
  {
    value: "housing_additional",
    label: "주택 - 추가주택",
    description: "이미 주택을 보유하고 추가 구입하는 경우",
    icon: "🏘️",
  },
  {
    value: "non_housing",
    label: "비주택",
    description: "오피스텔, 상가, 토지 등 주택 외 부동산",
    icon: "🏢",
  },
];

export const PROPERTY_OPTIONS_BUSINESS_HOUSING: SelectOption<PropertyType>[] = [
  {
    value: "housing_business",
    label: "주택",
    description: "사업용 주택 담보대출",
    icon: "🏠",
  },
];

export const PROPERTY_OPTIONS_BUSINESS_NON_HOUSING: SelectOption<PropertyType>[] =
  [
    {
      value: "non_housing",
      label: "비주택",
      description: "오피스텔, 상가, 토지 등",
      icon: "🏢",
    },
  ];

export const PROPERTY_OPTIONS_BUSINESS_ALL: SelectOption<PropertyType>[] = [
  {
    value: "housing_business",
    label: "주택",
    description: "사업용 주택 담보대출",
    icon: "🏠",
  },
  {
    value: "non_housing",
    label: "비주택",
    description: "오피스텔, 상가, 토지 등",
    icon: "🏢",
  },
];

export const HOUSING_PRICE_OPTIONS: SelectOption<HousingPrice>[] = [
  {
    value: "under_15",
    label: "15억원 이하",
    description: "담보주택 시가 15억원 이하",
    icon: "💰",
  },
  {
    value: "15_to_25",
    label: "15억원 초과 ~ 25억원 이하",
    description: "담보주택 시가 15억원 초과 25억원 이하",
    icon: "💎",
  },
  {
    value: "over_25",
    label: "25억원 초과",
    description: "담보주택 시가 25억원 초과",
    icon: "👑",
  },
];

export const LOAN_PURPOSE_OPTIONS: SelectOption<LoanPurpose>[] = [
  {
    value: "purchase",
    label: "부동산 구입",
    description: "부동산 구입을 위한 매매계약 잔금으로 사용되는 경우에요.",
    icon: "🏠",
  },
  {
    value: "non_purchase",
    label: "생활안정자금 및 운전자금",
    description: "사업자가 사업 운영자금으로 사용하는 자금이에요.",
    icon: "💰",
  },
];

export const REGION_HOUSING_OPTIONS: SelectOption<RegionTypeHousing>[] = [
  {
    value: "metro_regulated_non_needy",
    label: "수도권 규제지역",
    description: "투기지역·투기과열지구·조정대상지역, 서민실수요자 요건 미충족",
    icon: "📍",
  },
  {
    value: "metro_regulated_needy",
    label: "수도권 규제지역 (서민실수요자)",
    description:
      "투기지역·투기과열지구·조정대상지역, 부부합산 연소득 9천만원 이하 등",
    icon: "📍",
  },
  {
    value: "metro_non_regulated",
    label: "수도권 비규제지역",
    description: "수도권이지만 규제지역에 해당하지 않는 지역",
    icon: "📍",
  },
  {
    value: "non_metro",
    label: "비수도권",
    description: "서울·경기·인천 외 지역",
    icon: "📍",
  },
];

export const REGION_NON_HOUSING_OPTIONS: SelectOption<RegionTypeNonHousing>[] = [
  {
    value: "non_land_transaction",
    label: "비토지거래허가구역",
    description: "토지거래허가구역에 해당하지 않는 지역",
    icon: "✅",
  },
  {
    value: "land_transaction_permit",
    label: "토지거래허가구역",
    description: "국토교통부 지정 토지거래허가구역",
    icon: "🚫",
  },
];

export const BUSINESS_REGION_OPTIONS: SelectOption<BusinessRegion>[] = [
  {
    value: "metro_regulated",
    label: "수도권 규제지역",
    description: "투기지역·투기과열지구·조정대상지역",
    icon: "📍",
  },
  {
    value: "metro_non_regulated",
    label: "수도권 비규제지역",
    description: "수도권이지만 규제지역에 해당하지 않는 지역",
    icon: "📍",
  },
  {
    value: "non_metro",
    label: "비수도권",
    description: "서울·경기·인천 외 지역",
    icon: "📍",
  },
];

// ============================================================
// UI 흐름 헬퍼
// ============================================================

/** 사업자 유형 여부 판별 */
export function isBusinessBorrower(borrower: BorrowerType): boolean {
  return borrower !== "household";
}

/** 해당 사업자의 부동산 유형 선택지 결정 */
export function getPropertyOptionsForBorrower(
  borrower: BorrowerType
): SelectOption<PropertyType>[] {
  if (borrower === "household") {
    return PROPERTY_OPTIONS_HOUSEHOLD;
  }
  // 일반임대업 → 비주택만
  if (
    borrower === "general_rental_individual" ||
    borrower === "general_rental_corporate"
  ) {
    return PROPERTY_OPTIONS_BUSINESS_NON_HOUSING;
  }
  // 주택임대업, 주택매매업 → 주택만
  if (
    borrower === "housing_rental_individual" ||
    borrower === "housing_rental_corporate" ||
    borrower === "housing_sales"
  ) {
    return PROPERTY_OPTIONS_BUSINESS_HOUSING;
  }
  // 기타 부동산업/건설업, 일반업종 → 주택+비주택
  return PROPERTY_OPTIONS_BUSINESS_ALL;
}

/** 주택시가 선택이 필요한지 판별 */
export function needsHousingPrice(
  borrower: BorrowerType,
  property: PropertyType,
  purpose: LoanPurpose
): boolean {
  return (
    borrower === "household" &&
    (property === "housing_first" ||
      property === "housing_single" ||
      property === "housing_additional") &&
    purpose === "purchase"
  );
}

/** 비수도권 가계 주택인 경우 시가 불필요 (어떤 시가든 결과 동일) */
export function isNonMetroHouseholdHousing(
  borrower: BorrowerType,
  property: PropertyType,
  regionHousing: RegionTypeHousing
): boolean {
  return (
    borrower === "household" &&
    (property === "housing_first" ||
      property === "housing_single" ||
      property === "housing_additional") &&
    regionHousing === "non_metro"
  );
}
