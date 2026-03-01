// ============================================================
// 파이퍼 대출진단 - 규제 엔진
// 2025년 12월말 기준 부동산 담보대출 규제 판정 로직
// 39개 케이스 매칭 (순수 함수)
// ============================================================

import type {
  RegulationInput,
  RegulationOutput,
  RegulationValue,
  PropertyType,
  HousingPrice,
  LoanPurpose,
  BusinessRegion,
  BorrowerType,
} from "./types";

// ============================================================
// 헬퍼 함수 & 상수
// ============================================================

const NONE: RegulationValue = { type: "none" };
const RESTRICTED: RegulationValue = { type: "restricted" };
const BLOCKED: RegulationValue = { type: "blocked" };

const BLOCKED_OUTPUT: RegulationOutput = {
  ltv: BLOCKED,
  loanLimit: BLOCKED,
  dti: BLOCKED,
  dsr: BLOCKED,
  rti: BLOCKED,
  moveIn: BLOCKED,
  totalLoanCap: BLOCKED,
};

function pct(value: number, note?: string): RegulationValue {
  return note ? { type: "percent", value, note } : { type: "percent", value };
}

function amt(value: number, unit: string = "억원"): RegulationValue {
  return { type: "amount", value, unit };
}

function ratio(value: number): RegulationValue {
  return { type: "ratio", value };
}

function period(value: string): RegulationValue {
  return { type: "period", value };
}

/** 시가별 대출한도 매핑 (공통 패턴) */
function loanLimitByPrice(price: HousingPrice): RegulationValue {
  switch (price) {
    case "under_15":
      return amt(6);
    case "15_to_25":
      return amt(4);
    case "over_25":
      return amt(2);
    default:
      return NONE;
  }
}

/** 가계 주택 계열 여부 */
function isHouseholdHousing(property: PropertyType): boolean {
  return (
    property === "housing_first" ||
    property === "housing_single" ||
    property === "housing_additional"
  );
}

// ============================================================
// 메인 평가 함수
// ============================================================

export function evaluate(input: RegulationInput): RegulationOutput {
  const { borrower, property } = input;

  // 가계
  if (borrower === "household") {
    if (isHouseholdHousing(property)) {
      return evaluateHouseholdHousing(input);
    }
    // 비주택
    return evaluateHouseholdNonHousing(input);
  }

  // 사업자
  return evaluateBusiness(input);
}

// ============================================================
// 가계 - 주택 (H-NM, H-MNR, H-MR, H-MS)
// ============================================================

function evaluateHouseholdHousing(input: RegulationInput): RegulationOutput {
  const { property, housingPrice, loanPurpose, regionHousing } = input;

  switch (regionHousing) {
    case "non_metro":
      return evaluateNonMetro(property);
    case "metro_non_regulated":
      return evaluateMetroNonRegulated(property, housingPrice, loanPurpose);
    case "metro_regulated_non_needy":
      return evaluateMetroRegulatedNonNeedy(
        property,
        housingPrice,
        loanPurpose
      );
    case "metro_regulated_needy":
      return evaluateMetroRegulatedNeedy(property, housingPrice, loanPurpose);
    default:
      return BLOCKED_OUTPUT;
  }
}

// ──────────────────────────────────────────
// H-NM-1~3: 비수도권 가계 주택
// ──────────────────────────────────────────

function evaluateNonMetro(property: PropertyType): RegulationOutput {
  switch (property) {
    // H-NM-1: 생애최초 비수도권
    case "housing_first":
      return {
        ltv: pct(80),
        loanLimit: amt(6),
        dti: NONE,
        dsr: pct(40),
        rti: NONE,
        moveIn: NONE,
        totalLoanCap: NONE,
      };

    // H-NM-2: 1주택 비수도권
    case "housing_single":
      return {
        ltv: pct(70),
        loanLimit: NONE,
        dti: NONE,
        dsr: pct(40),
        rti: NONE,
        moveIn: NONE,
        totalLoanCap: NONE,
      };

    // H-NM-3: 추가주택 비수도권
    case "housing_additional":
      return {
        ltv: pct(60),
        loanLimit: NONE,
        dti: NONE,
        dsr: pct(40),
        rti: NONE,
        moveIn: NONE,
        totalLoanCap: NONE,
      };

    default:
      return BLOCKED_OUTPUT;
  }
}

// ──────────────────────────────────────────
// H-MNR-1~5: 수도권 비규제지역 가계 주택
// ──────────────────────────────────────────

function evaluateMetroNonRegulated(
  property: PropertyType,
  price: HousingPrice,
  purpose: LoanPurpose
): RegulationOutput {
  // H-MNR-5: 추가주택 → 대출불가
  if (property === "housing_additional") {
    return BLOCKED_OUTPUT;
  }

  // H-MNR-1: 1주택/생애최초 비구입
  if (purpose === "non_purchase") {
    return {
      ltv: pct(70),
      loanLimit: amt(1),
      dti: NONE,
      dsr: pct(40),
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    };
  }

  // H-MNR-2~4: 생애최초/1주택 구입 (시가별)
  return {
    ltv: pct(70),
    loanLimit: loanLimitByPrice(price),
    dti: NONE,
    dsr: pct(40),
    rti: NONE,
    moveIn: period("6개월이내"),
    totalLoanCap: NONE,
  };
}

// ──────────────────────────────────────────
// H-MR-1~8: 수도권 규제지역 비서민실수요자
// ──────────────────────────────────────────

function evaluateMetroRegulatedNonNeedy(
  property: PropertyType,
  price: HousingPrice,
  purpose: LoanPurpose
): RegulationOutput {
  // H-MR-8: 추가주택 → 대출불가
  if (property === "housing_additional") {
    return BLOCKED_OUTPUT;
  }

  // 1주택
  if (property === "housing_single") {
    // H-MR-1: 비구입
    if (purpose === "non_purchase") {
      return {
        ltv: pct(40),
        loanLimit: amt(1),
        dti: pct(40, "아파트에만 적용"),
        dsr: pct(40),
        rti: NONE,
        moveIn: NONE,
        totalLoanCap: NONE,
      };
    }

    // H-MR-2~4: 구입 (시가별)
    return {
      ltv: pct(40),
      loanLimit: loanLimitByPrice(price),
      dti: pct(40, "아파트에만 적용"),
      dsr: pct(40),
      rti: NONE,
      moveIn: period("6개월이내"),
      totalLoanCap: NONE,
    };
  }

  // 생애최초 (H-MR-5~7)
  // 생애최초구입은 항상 구입 목적이지만, 비구입이 들어와도 동일 처리
  return {
    ltv: pct(70),
    loanLimit: loanLimitByPrice(price),
    dti: pct(60, "아파트에만 적용"),
    dsr: pct(40),
    rti: NONE,
    moveIn: period("6개월이내"),
    totalLoanCap: NONE,
  };
}

// ──────────────────────────────────────────
// H-MS-1~5: 수도권 규제지역 서민실수요자
// ──────────────────────────────────────────

function evaluateMetroRegulatedNeedy(
  property: PropertyType,
  price: HousingPrice,
  purpose: LoanPurpose
): RegulationOutput {
  // H-MS-5: 추가주택 → 대출불가
  if (property === "housing_additional") {
    return BLOCKED_OUTPUT;
  }

  // H-MS-1: 비구입 (1주택/생애최초)
  if (purpose === "non_purchase") {
    return {
      ltv: pct(60),
      loanLimit: amt(1),
      dti: pct(60, "아파트에만 적용"),
      dsr: pct(40),
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    };
  }

  // H-MS-2~4: 구입 (시가별, 1주택+생애최초 동일 결과)
  return {
    ltv: pct(60),
    loanLimit: loanLimitByPrice(price),
    dti: pct(60, "아파트에만 적용"),
    dsr: pct(40),
    rti: NONE,
    moveIn: period("6개월이내"),
    totalLoanCap: NONE,
  };
}

// ============================================================
// 가계 - 비주택 (NH-1~2)
// ============================================================

function evaluateHouseholdNonHousing(input: RegulationInput): RegulationOutput {
  const { regionNonHousing } = input;

  // NH-2: 토지거래허가구역
  if (regionNonHousing === "land_transaction_permit") {
    return {
      ltv: pct(40),
      loanLimit: NONE,
      dti: NONE,
      dsr: pct(40),
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    };
  }

  // NH-1: 비토지거래허가구역 (default)
  return {
    ltv: pct(70),
    loanLimit: NONE,
    dti: NONE,
    dsr: pct(40),
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: NONE,
  };
}

// ============================================================
// 사업자 (B-1~11)
// ============================================================

function evaluateBusiness(input: RegulationInput): RegulationOutput {
  const { borrower, property, businessRegion, loanPurpose } = input;

  switch (borrower) {
    // ── 주택매매업 (B-1, B-2) ──
    case "housing_sales":
      return evaluateHousingSales(businessRegion);

    // ── 주택임대업 개인 (B-3, B-4) ──
    case "housing_rental_individual":
      return evaluateHousingRentalIndividual(businessRegion);

    // ── 주택임대업 법인 (B-5, B-6) ──
    case "housing_rental_corporate":
      return evaluateHousingRentalCorporate(businessRegion);

    // ── 일반임대업 개인 (B-7) ──
    case "general_rental_individual":
      return evaluateGeneralRentalIndividual();

    // ── 일반임대업 법인 (B-8) ──
    case "general_rental_corporate":
      return evaluateGeneralRentalCorporate();

    // ── 기타 부동산업/건설업 (B-9, B-10) ──
    case "realestate_construction":
      return evaluateRealestateConstruction(
        property,
        businessRegion,
        loanPurpose
      );

    // ── 그 외 업종 (B-9, B-11) ──
    case "general_business":
      return evaluateGeneralBusiness(property, businessRegion, loanPurpose);

    default:
      return BLOCKED_OUTPUT;
  }
}

// ── B-1, B-2: 주택매매업 ──

function evaluateHousingSales(region: BusinessRegion): RegulationOutput {
  // B-2: 수도권 → 대출불가
  if (region === "metro_regulated" || region === "metro_non_regulated") {
    return BLOCKED_OUTPUT;
  }

  // B-1: 비수도권
  return {
    ltv: pct(60),
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-3, B-4: 주택임대업 개인사업자 ──

function evaluateHousingRentalIndividual(
  region: BusinessRegion
): RegulationOutput {
  // B-4: 수도권 → 대출불가
  if (region === "metro_regulated" || region === "metro_non_regulated") {
    return BLOCKED_OUTPUT;
  }

  // B-3: 비수도권
  return {
    ltv: pct(60),
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: ratio(1.25),
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-5, B-6: 주택임대업 법인사업자 ──

function evaluateHousingRentalCorporate(
  region: BusinessRegion
): RegulationOutput {
  // B-6: 수도권 → 대출불가
  if (region === "metro_regulated" || region === "metro_non_regulated") {
    return BLOCKED_OUTPUT;
  }

  // B-5: 비수도권
  return {
    ltv: pct(60),
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-7: 일반임대업 개인사업자 ──

function evaluateGeneralRentalIndividual(): RegulationOutput {
  return {
    ltv: NONE,
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: ratio(1.5),
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-8: 일반임대업 법인사업자 ──

function evaluateGeneralRentalCorporate(): RegulationOutput {
  return {
    ltv: NONE,
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-9, B-10: 기타 부동산업/건설업 ──

function evaluateRealestateConstruction(
  property: PropertyType,
  region: BusinessRegion,
  purpose: LoanPurpose
): RegulationOutput {
  // B-9: 주택 + 수도권규제 + 구입 → 대출불가
  if (
    property === "housing_business" &&
    region === "metro_regulated" &&
    purpose === "purchase"
  ) {
    return BLOCKED_OUTPUT;
  }

  // B-10: 그 외 (비규제/비수도권, 또는 비구입)
  return {
    ltv: NONE,
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: RESTRICTED,
  };
}

// ── B-9, B-11: 그 외 업종 사업자 ──

function evaluateGeneralBusiness(
  property: PropertyType,
  region: BusinessRegion,
  purpose: LoanPurpose
): RegulationOutput {
  // B-9: 주택 + 수도권규제 + 구입 → 대출불가
  if (
    property === "housing_business" &&
    region === "metro_regulated" &&
    purpose === "purchase"
  ) {
    return BLOCKED_OUTPUT;
  }

  // B-11: 그 외 → 모든 규제 없음
  return {
    ltv: NONE,
    loanLimit: NONE,
    dti: NONE,
    dsr: NONE,
    rti: NONE,
    moveIn: NONE,
    totalLoanCap: NONE,
  };
}
