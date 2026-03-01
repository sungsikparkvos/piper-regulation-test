// ============================================================
// 서민실수요자 판별 도우미
// 투기지역 / 조정대상지역 기준 자동 판별
// ============================================================

import { NEEDY_REQUIREMENTS } from "./constants";

// ============================================================
// 타입 정의
// ============================================================

export interface NeedyInput {
  /** 부부합산 연소득 (만원) */
  annualIncome: number;
  /** 주택가격 (만원) */
  housingPrice: number;
  /** 무주택 여부 */
  isNonOwner: boolean;
}

export interface NeedyResult {
  /** 서민실수요자 해당 여부 */
  isNeedy: boolean;
  /** 충족/미충족 항목별 상세 */
  details: {
    incomeOk: boolean;
    priceOk: boolean;
    ownershipOk: boolean;
  };
  /** 적용 기준 */
  appliedStandard: "speculation" | "overheated";
  /** 미충족 사유 (해당 시) */
  failReasons: string[];
}

// ============================================================
// 메인 함수
// ============================================================

/**
 * 서민실수요자 해당 여부 판별
 *
 * @param input - 소득/가격/무주택 정보
 * @param isSpeculationArea - 투기지역 여부 (true: 투기지역 기준, false: 조정대상지역 기준)
 * @returns 서민실수요자 판별 결과
 */
export function checkNeedyStatus(
  input: NeedyInput,
  isSpeculationArea: boolean
): NeedyResult {
  const standard = isSpeculationArea ? "speculation" : "overheated";
  const req = NEEDY_REQUIREMENTS[standard];
  const failReasons: string[] = [];

  const incomeOk = input.annualIncome <= req.maxIncome;
  if (!incomeOk) {
    failReasons.push(
      `부부합산 연소득 ${formatManwon(req.maxIncome)} 초과 (${formatManwon(input.annualIncome)})`
    );
  }

  const priceOk = input.housingPrice <= req.maxPrice;
  if (!priceOk) {
    failReasons.push(
      `주택가격 ${formatManwon(req.maxPrice)} 초과 (${formatManwon(input.housingPrice)})`
    );
  }

  const ownershipOk = input.isNonOwner;
  if (!ownershipOk) {
    failReasons.push("무주택 요건 미충족");
  }

  const isNeedy = incomeOk && priceOk && ownershipOk;

  return {
    isNeedy,
    details: { incomeOk, priceOk, ownershipOk },
    appliedStandard: standard,
    failReasons,
  };
}

/**
 * 만원 단위를 사람이 읽기 쉬운 형태로 변환
 * 9000 → "9,000만원", 90000 → "9억원"
 */
export function formatManwon(value: number): string {
  if (value >= 10000) {
    const eok = value / 10000;
    return Number.isInteger(eok) ? `${eok}억원` : `${eok.toFixed(1)}억원`;
  }
  return `${value.toLocaleString("ko-KR")}만원`;
}
