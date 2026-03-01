// ============================================================
// 파이퍼 대출진단 - 지역 판별 & 서민실수요자 판별 테스트
// region-resolver + needy-resolver 전수 테스트
// ============================================================

import {
  resolveRegion,
  toHousingRegionType,
  toNonHousingRegionType,
  toBusinessRegionType,
} from "@/lib/regulation/region-resolver";
import type { RegionResolveResult } from "@/lib/regulation/region-resolver";
import { checkNeedyStatus, formatManwon } from "@/lib/regulation/needy-resolver";

// ── 헬퍼: RegionResolveResult 생성 ──

function makeRegionResult(
  overrides: Partial<RegionResolveResult>
): RegionResolveResult {
  return {
    isMetro: false,
    isRegulated: false,
    isSpeculation: false,
    isLandTransactionPermit: false,
    matchedArea: null,
    normalizedAddress: "",
    ...overrides,
  };
}

// ============================================================
// resolveRegion 테스트
// ============================================================

describe("resolveRegion", () => {
  it("빈 주소 → 모두 false", () => {
    const result = resolveRegion("");
    expect(result.isMetro).toBe(false);
    expect(result.isRegulated).toBe(false);
    expect(result.isSpeculation).toBe(false);
    expect(result.isLandTransactionPermit).toBe(false);
    expect(result.matchedArea).toBeNull();
    expect(result.normalizedAddress).toBe("");
  });

  it("공백만 있는 주소 → 모두 false", () => {
    const result = resolveRegion("   ");
    expect(result.isMetro).toBe(false);
    expect(result.isRegulated).toBe(false);
    expect(result.isSpeculation).toBe(false);
    expect(result.isLandTransactionPermit).toBe(false);
  });

  it("서울특별시 강남구 역삼동 → 투기지역, 규제지역, 토지거래허가구역, 수도권", () => {
    const result = resolveRegion("서울특별시 강남구 역삼동");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.isSpeculation).toBe(true);
    expect(result.isLandTransactionPermit).toBe(true);
    expect(result.matchedArea).toBe("서울시 강남구");
    expect(result.normalizedAddress).toBe("서울시 강남구");
  });

  it("서울시 마포구 서교동 → 수도권, 규제지역(서울시 전체), 비투기지역", () => {
    const result = resolveRegion("서울시 마포구 서교동");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.isSpeculation).toBe(false);
    expect(result.matchedArea).toBe("서울시 전체");
  });

  it("경기도 성남시 분당구 정자동 → 수도권, 규제지역, 비투기지역", () => {
    const result = resolveRegion("경기도 성남시 분당구 정자동");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.isSpeculation).toBe(false);
    expect(result.matchedArea).toBe("성남시 분당구");
  });

  it("경기도 과천시 중앙동 → 수도권, 규제지역", () => {
    const result = resolveRegion("경기도 과천시 중앙동");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.matchedArea).toBe("과천시");
  });

  it("경기도 수원시 영통구 → 수도권, 규제지역", () => {
    const result = resolveRegion("경기도 수원시 영통구");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.matchedArea).toBe("수원시 영통구");
  });

  it("경기도 용인시 수지구 → 수도권, 규제지역", () => {
    const result = resolveRegion("경기도 용인시 수지구");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.matchedArea).toBe("용인시 수지구");
  });

  it("경기도 수원시 권선구 → 수도권, 비규제지역", () => {
    const result = resolveRegion("경기도 수원시 권선구");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(false);
    expect(result.matchedArea).toBeNull();
  });

  it("부산광역시 해운대구 → 비수도권, 비규제지역", () => {
    const result = resolveRegion("부산광역시 해운대구");
    expect(result.isMetro).toBe(false);
    expect(result.isRegulated).toBe(false);
    expect(result.isSpeculation).toBe(false);
    expect(result.isLandTransactionPermit).toBe(false);
  });

  it("서울시 송파구 → 투기지역, 토지거래허가구역", () => {
    const result = resolveRegion("서울시 송파구");
    expect(result.isSpeculation).toBe(true);
    expect(result.isLandTransactionPermit).toBe(true);
    expect(result.isRegulated).toBe(true);
    expect(result.matchedArea).toBe("서울시 송파구");
  });

  it("인천시 연수구 → 수도권, 비규제지역", () => {
    const result = resolveRegion("인천시 연수구");
    expect(result.isMetro).toBe(true);
    expect(result.isRegulated).toBe(false);
    expect(result.isSpeculation).toBe(false);
  });
});

// ============================================================
// toHousingRegionType 테스트
// ============================================================

describe("toHousingRegionType", () => {
  it("비수도권 → non_metro", () => {
    const result = makeRegionResult({ isMetro: false });
    expect(toHousingRegionType(result, false)).toBe("non_metro");
  });

  it("비수도권 (needy=true이더라도) → non_metro", () => {
    const result = makeRegionResult({ isMetro: false });
    expect(toHousingRegionType(result, true)).toBe("non_metro");
  });

  it("수도권 + 규제 + 서민실수요자 → metro_regulated_needy", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: true });
    expect(toHousingRegionType(result, true)).toBe("metro_regulated_needy");
  });

  it("수도권 + 규제 + 비서민실수요자 → metro_regulated_non_needy", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: true });
    expect(toHousingRegionType(result, false)).toBe(
      "metro_regulated_non_needy"
    );
  });

  it("수도권 + 비규제 → metro_non_regulated", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: false });
    expect(toHousingRegionType(result, false)).toBe("metro_non_regulated");
  });

  it("수도권 + 비규제 (needy=true이더라도) → metro_non_regulated", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: false });
    expect(toHousingRegionType(result, true)).toBe("metro_non_regulated");
  });
});

// ============================================================
// toNonHousingRegionType 테스트
// ============================================================

describe("toNonHousingRegionType", () => {
  it("토지거래허가구역 → land_transaction_permit", () => {
    const result = makeRegionResult({ isLandTransactionPermit: true });
    expect(toNonHousingRegionType(result)).toBe("land_transaction_permit");
  });

  it("비토지거래허가구역 → non_land_transaction", () => {
    const result = makeRegionResult({ isLandTransactionPermit: false });
    expect(toNonHousingRegionType(result)).toBe("non_land_transaction");
  });
});

// ============================================================
// toBusinessRegionType 테스트
// ============================================================

describe("toBusinessRegionType", () => {
  it("비수도권 → non_metro", () => {
    const result = makeRegionResult({ isMetro: false });
    expect(toBusinessRegionType(result)).toBe("non_metro");
  });

  it("수도권 + 규제 → metro_regulated", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: true });
    expect(toBusinessRegionType(result)).toBe("metro_regulated");
  });

  it("수도권 + 비규제 → metro_non_regulated", () => {
    const result = makeRegionResult({ isMetro: true, isRegulated: false });
    expect(toBusinessRegionType(result)).toBe("metro_non_regulated");
  });
});

// ============================================================
// checkNeedyStatus 테스트
// ============================================================

describe("checkNeedyStatus", () => {
  it("투기지역, 소득 8000, 가격 80000, 무주택 → isNeedy=true", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 80000, isNonOwner: true },
      true // isSpeculationArea
    );
    expect(result.isNeedy).toBe(true);
    expect(result.details.incomeOk).toBe(true);
    expect(result.details.priceOk).toBe(true);
    expect(result.details.ownershipOk).toBe(true);
    expect(result.appliedStandard).toBe("speculation");
    expect(result.failReasons).toHaveLength(0);
  });

  it("투기지역, 소득 10000, 가격 80000, 무주택 → isNeedy=false (소득초과)", () => {
    const result = checkNeedyStatus(
      { annualIncome: 10000, housingPrice: 80000, isNonOwner: true },
      true
    );
    expect(result.isNeedy).toBe(false);
    expect(result.details.incomeOk).toBe(false);
    expect(result.details.priceOk).toBe(true);
    expect(result.details.ownershipOk).toBe(true);
    expect(result.failReasons).toHaveLength(1);
    expect(result.failReasons[0]).toContain("연소득");
  });

  it("투기지역, 소득 8000, 가격 100000, 무주택 → isNeedy=false (가격초과)", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 100000, isNonOwner: true },
      true
    );
    expect(result.isNeedy).toBe(false);
    expect(result.details.incomeOk).toBe(true);
    expect(result.details.priceOk).toBe(false);
    expect(result.details.ownershipOk).toBe(true);
    expect(result.failReasons).toHaveLength(1);
    expect(result.failReasons[0]).toContain("주택가격");
  });

  it("투기지역, 소득 8000, 가격 80000, 유주택 → isNeedy=false (무주택미충족)", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 80000, isNonOwner: false },
      true
    );
    expect(result.isNeedy).toBe(false);
    expect(result.details.incomeOk).toBe(true);
    expect(result.details.priceOk).toBe(true);
    expect(result.details.ownershipOk).toBe(false);
    expect(result.failReasons).toHaveLength(1);
    expect(result.failReasons[0]).toContain("무주택");
  });

  it("조정대상지역, 소득 8000, 가격 75000, 무주택 → isNeedy=true", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 75000, isNonOwner: true },
      false // isSpeculationArea = false → overheated
    );
    expect(result.isNeedy).toBe(true);
    expect(result.details.incomeOk).toBe(true);
    expect(result.details.priceOk).toBe(true);
    expect(result.details.ownershipOk).toBe(true);
    expect(result.appliedStandard).toBe("overheated");
    expect(result.failReasons).toHaveLength(0);
  });

  it("조정대상지역, 소득 8000, 가격 85000, 무주택 → isNeedy=false (가격초과, 8억 기준)", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 85000, isNonOwner: true },
      false
    );
    expect(result.isNeedy).toBe(false);
    expect(result.details.priceOk).toBe(false);
    expect(result.appliedStandard).toBe("overheated");
    expect(result.failReasons).toHaveLength(1);
    expect(result.failReasons[0]).toContain("주택가격");
  });

  it("failReasons에 복수 미충족 사유 포함", () => {
    const result = checkNeedyStatus(
      { annualIncome: 10000, housingPrice: 100000, isNonOwner: false },
      true
    );
    expect(result.isNeedy).toBe(false);
    expect(result.failReasons).toHaveLength(3);
    expect(result.failReasons[0]).toContain("연소득");
    expect(result.failReasons[1]).toContain("주택가격");
    expect(result.failReasons[2]).toContain("무주택");
  });

  it("투기지역 경계값: 소득 정확히 9000 → incomeOk=true", () => {
    const result = checkNeedyStatus(
      { annualIncome: 9000, housingPrice: 80000, isNonOwner: true },
      true
    );
    expect(result.details.incomeOk).toBe(true);
    expect(result.isNeedy).toBe(true);
  });

  it("투기지역 경계값: 가격 정확히 90000 → priceOk=true", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 90000, isNonOwner: true },
      true
    );
    expect(result.details.priceOk).toBe(true);
    expect(result.isNeedy).toBe(true);
  });

  it("조정대상지역 경계값: 가격 정확히 80000 → priceOk=true", () => {
    const result = checkNeedyStatus(
      { annualIncome: 8000, housingPrice: 80000, isNonOwner: true },
      false
    );
    expect(result.details.priceOk).toBe(true);
    expect(result.isNeedy).toBe(true);
  });
});

// ============================================================
// formatManwon 테스트
// ============================================================

describe("formatManwon", () => {
  it('9000 → "9,000만원"', () => {
    expect(formatManwon(9000)).toBe("9,000만원");
  });

  it('90000 → "9억원"', () => {
    expect(formatManwon(90000)).toBe("9억원");
  });

  it('80000 → "8억원"', () => {
    expect(formatManwon(80000)).toBe("8억원");
  });

  it('15000 → "1.5억원"', () => {
    expect(formatManwon(15000)).toBe("1.5억원");
  });

  it('10000 → "1억원"', () => {
    expect(formatManwon(10000)).toBe("1억원");
  });

  it('100000 → "10억원"', () => {
    expect(formatManwon(100000)).toBe("10억원");
  });

  it('5000 → "5,000만원"', () => {
    expect(formatManwon(5000)).toBe("5,000만원");
  });
});
