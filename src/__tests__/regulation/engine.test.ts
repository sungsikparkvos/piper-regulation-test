// ============================================================
// 파이퍼 대출진단 - 규제 엔진 전수 테스트 (40개 케이스)
// 2025년 12월말 기준 부동산 담보대출 규제
// ============================================================

import { evaluate } from "@/lib/regulation/engine";
import type { RegulationInput, RegulationOutput } from "@/lib/regulation/types";

// ── 헬퍼: 기본 입력값 생성 ──

function makeInput(overrides: Partial<RegulationInput>): RegulationInput {
  return {
    borrower: "household",
    property: "housing_single",
    housingPrice: "not_applicable",
    loanPurpose: "purchase",
    regionHousing: "not_applicable",
    regionNonHousing: "not_applicable",
    businessRegion: "not_applicable",
    ...overrides,
  };
}

// ── 공통 RegulationValue 상수 ──

const NONE = { type: "none" } as const;
const BLOCKED = { type: "blocked" } as const;
const RESTRICTED = { type: "restricted" } as const;

// ============================================================
// H-NM: 비수도권 가계 주택 (3 tests)
// ============================================================

describe("H-NM: 비수도권 가계 주택", () => {
  test("H-NM-1: 생애최초 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 80 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("H-NM-2: 1주택 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: NONE,
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("H-NM-3: 추가주택 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_additional",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: NONE,
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });
});

// ============================================================
// H-MNR: 수도권 비규제지역 가계 주택 (8 tests)
// ============================================================

describe("H-MNR: 수도권 비규제지역 가계 주택", () => {
  test("H-MNR-1: 1주택 비구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "not_applicable",
        loanPurpose: "non_purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 1, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-2a: 생애최초 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-2b: 1주택 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-3a: 생애최초 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-3b: 1주택 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-4a: 생애최초 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-4b: 1주택 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MNR-5: 추가주택 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_additional",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "metro_non_regulated",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });
});

// ============================================================
// H-MR: 수도권 규제지역 비서민실수요자 (8 tests)
// ============================================================

describe("H-MR: 수도권 규제지역 비서민실수요자", () => {
  test("H-MR-1: 1주택 비구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "not_applicable",
        loanPurpose: "non_purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 40 },
      loanLimit: { type: "amount", value: 1, unit: "억원" },
      dti: { type: "percent", value: 40, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("H-MR-2: 1주택 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 40 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: { type: "percent", value: 40, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-3: 1주택 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 40 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: { type: "percent", value: 40, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-4: 1주택 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 40 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: { type: "percent", value: 40, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-5: 생애최초 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-6: 생애최초 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-7: 생애최초 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MR-8: 추가주택 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_additional",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_non_needy",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });
});

// ============================================================
// H-MS: 수도권 규제지역 서민실수요자 (8 tests)
// ============================================================

describe("H-MS: 수도권 규제지역 서민실수요자", () => {
  test("H-MS-1: 1주택 비구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "not_applicable",
        loanPurpose: "non_purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 1, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("H-MS-2a: 1주택 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-2b: 생애최초 15억이하 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "under_15",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 6, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-3a: 1주택 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-3b: 생애최초 15~25억 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "15_to_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 4, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-4a: 1주택 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_single",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-4b: 생애최초 25억초과 구입", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_first",
        housingPrice: "over_25",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: { type: "amount", value: 2, unit: "억원" },
      dti: { type: "percent", value: 60, note: "아파트에만 적용" },
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: { type: "period", value: "6개월이내" },
      totalLoanCap: NONE,
    });
  });

  test("H-MS-5: 추가주택 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "housing_additional",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "metro_regulated_needy",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });
});

// ============================================================
// NH: 가계 비주택 (2 tests)
// ============================================================

describe("NH: 가계 비주택", () => {
  test("NH-1: 비토지거래허가구역", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "non_housing",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        regionNonHousing: "non_land_transaction",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 70 },
      loanLimit: NONE,
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });

  test("NH-2: 토지거래허가구역", () => {
    const result = evaluate(
      makeInput({
        borrower: "household",
        property: "non_housing",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        regionNonHousing: "land_transaction_permit",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 40 },
      loanLimit: NONE,
      dti: NONE,
      dsr: { type: "percent", value: 40 },
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });
});

// ============================================================
// B: 사업자 (11 tests)
// ============================================================

describe("B: 사업자", () => {
  test("B-1: 주택매매업 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_sales",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-2: 주택매매업 수도권규제 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_sales",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "metro_regulated",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });

  test("B-3: 주택임대업 개인 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_rental_individual",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: { type: "ratio", value: 1.25 },
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-4: 주택임대업 개인 수도권규제 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_rental_individual",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "metro_regulated",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });

  test("B-5: 주택임대업 법인 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_rental_corporate",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: { type: "percent", value: 60 },
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-6: 주택임대업 법인 수도권규제 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "housing_rental_corporate",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "metro_regulated",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });

  test("B-7: 일반임대업 개인 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "general_rental_individual",
        property: "non_housing",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: NONE,
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: { type: "ratio", value: 1.5 },
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-8: 일반임대업 법인 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "general_rental_corporate",
        property: "non_housing",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: NONE,
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-9: 부동산업/건설업 수도권규제 주택 구입 → 대출불가", () => {
    const result = evaluate(
      makeInput({
        borrower: "realestate_construction",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "metro_regulated",
      })
    );
    expect(result.ltv).toEqual(BLOCKED);
  });

  test("B-10: 부동산업/건설업 비수도권", () => {
    const result = evaluate(
      makeInput({
        borrower: "realestate_construction",
        property: "housing_business",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: NONE,
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: RESTRICTED,
    });
  });

  test("B-11: 그외업종 비수도권 비주택", () => {
    const result = evaluate(
      makeInput({
        borrower: "general_business",
        property: "non_housing",
        housingPrice: "not_applicable",
        loanPurpose: "purchase",
        regionHousing: "not_applicable",
        businessRegion: "non_metro",
      })
    );
    expect(result).toEqual<RegulationOutput>({
      ltv: NONE,
      loanLimit: NONE,
      dti: NONE,
      dsr: NONE,
      rti: NONE,
      moveIn: NONE,
      totalLoanCap: NONE,
    });
  });
});
