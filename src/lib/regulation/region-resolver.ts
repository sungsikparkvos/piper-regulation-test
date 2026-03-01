// ============================================================
// 규제지역 자동 판별 (주소 → 지역 구분)
// 시/구/동 단위 매칭
// ============================================================

import {
  SPECULATION_AREAS,
  REGULATED_AREAS,
  LAND_TRANSACTION_PERMIT_AREAS,
  METRO_CITIES,
} from "./constants";

// ============================================================
// 타입 정의
// ============================================================

export interface RegionResolveResult {
  /** 수도권 여부 */
  isMetro: boolean;
  /** 규제지역 여부 (투기지역 + 투기과열지구/조정대상지역) */
  isRegulated: boolean;
  /** 투기지역 여부 */
  isSpeculation: boolean;
  /** 토지거래허가구역 여부 */
  isLandTransactionPermit: boolean;
  /** 매칭된 규제지역명 */
  matchedArea: string | null;
  /** 정규화된 주소 */
  normalizedAddress: string;
}

// ============================================================
// 주소 정규화
// ============================================================

/**
 * 한국 주소를 정규화하여 매칭 가능한 형태로 변환
 * "서울특별시 강남구 역삼동" → "서울시 강남구"
 * "경기도 성남시 분당구 정자동" → "성남시 분당구"
 */
function normalizeAddress(address: string): string {
  let normalized = address.trim();

  // 특별시/광역시/특별자치시/도 → 시 변환
  normalized = normalized.replace(/특별시/g, "시");
  normalized = normalized.replace(/광역시/g, "시");
  normalized = normalized.replace(/특별자치시/g, "시");
  normalized = normalized.replace(/특별자치도/g, "도");

  // "경기도 " 제거 (시 단위로 매칭하므로)
  normalized = normalized.replace(/^경기도\s+/, "");
  normalized = normalized.replace(/^충청북도\s+/, "");
  normalized = normalized.replace(/^충청남도\s+/, "");
  normalized = normalized.replace(/^전라북도\s+/, "");
  normalized = normalized.replace(/^전라남도\s+/, "");
  normalized = normalized.replace(/^경상북도\s+/, "");
  normalized = normalized.replace(/^경상남도\s+/, "");
  normalized = normalized.replace(/^강원도\s+/, "");
  normalized = normalized.replace(/^제주도\s+/, "");

  // 불필요한 공백 정리
  normalized = normalized.replace(/\s+/g, " ").trim();

  return normalized;
}

/**
 * 주소에서 시/구 단위까지 추출
 * "서울시 강남구 역삼동 123-45" → "서울시 강남구"
 * "성남시 분당구 정자동" → "성남시 분당구"
 * "과천시 중앙동" → "과천시"
 */
function extractCityDistrict(normalized: string): string {
  const parts = normalized.split(" ");

  // 시 + 구 조합 (예: "서울시 강남구", "성남시 분당구")
  if (parts.length >= 2 && parts[0].endsWith("시") && parts[1].endsWith("구")) {
    return `${parts[0]} ${parts[1]}`;
  }

  // 시만 (예: "과천시", "광명시", "의왕시", "하남시")
  if (parts.length >= 1 && parts[0].endsWith("시")) {
    return parts[0];
  }

  return normalized;
}

/**
 * 주소에서 시/도 추출하여 수도권 판별
 */
function checkMetro(address: string): boolean {
  const original = address.trim();

  for (const metro of METRO_CITIES) {
    if (original.includes(metro)) {
      return true;
    }
  }

  return false;
}

// ============================================================
// 메인 함수
// ============================================================

/**
 * 주소 문자열로 규제지역/투기지역/토지거래허가구역 자동 판별
 *
 * @param address - 한국 주소 문자열 (예: "서울특별시 강남구 역삼동")
 * @returns 지역 구분 결과
 */
export function resolveRegion(address: string): RegionResolveResult {
  if (!address.trim()) {
    return {
      isMetro: false,
      isRegulated: false,
      isSpeculation: false,
      isLandTransactionPermit: false,
      matchedArea: null,
      normalizedAddress: "",
    };
  }

  const normalized = normalizeAddress(address);
  const cityDistrict = extractCityDistrict(normalized);
  const isMetro = checkMetro(address);

  // 투기지역 판별
  const isSpeculation = SPECULATION_AREAS.some(
    (area) => cityDistrict === area || cityDistrict.startsWith(area)
  );

  // 규제지역 판별 (투기지역 포함)
  let isRegulated = isSpeculation;
  let matchedArea: string | null = isSpeculation
    ? SPECULATION_AREAS.find(
        (a) => cityDistrict === a || cityDistrict.startsWith(a)
      ) ?? null
    : null;

  if (!isRegulated) {
    // "서울시 전체" 특수 처리
    if (
      normalized.startsWith("서울시") ||
      address.includes("서울")
    ) {
      isRegulated = true;
      matchedArea = "서울시 전체";
    } else {
      // 나머지 규제지역 매칭
      const matched = REGULATED_AREAS.find(
        (area) =>
          area !== "서울시 전체" &&
          (cityDistrict === area || cityDistrict.startsWith(area))
      );
      if (matched) {
        isRegulated = true;
        matchedArea = matched;
      }
    }
  }

  // 토지거래허가구역 판별
  const isLandTransactionPermit = LAND_TRANSACTION_PERMIT_AREAS.some(
    (area) => cityDistrict === area || cityDistrict.startsWith(area)
  );

  return {
    isMetro,
    isRegulated,
    isSpeculation,
    isLandTransactionPermit,
    matchedArea,
    normalizedAddress: cityDistrict,
  };
}

/**
 * resolveRegion 결과 → RegionTypeHousing 자동 매핑
 * (서민실수요자 여부는 별도 판별 필요)
 */
export function toHousingRegionType(
  result: RegionResolveResult,
  isNeedy: boolean
): "metro_regulated_non_needy" | "metro_regulated_needy" | "metro_non_regulated" | "non_metro" {
  if (!result.isMetro) {
    return "non_metro";
  }
  if (result.isRegulated) {
    return isNeedy ? "metro_regulated_needy" : "metro_regulated_non_needy";
  }
  return "metro_non_regulated";
}

/**
 * resolveRegion 결과 → RegionTypeNonHousing 자동 매핑
 */
export function toNonHousingRegionType(
  result: RegionResolveResult
): "land_transaction_permit" | "non_land_transaction" {
  return result.isLandTransactionPermit
    ? "land_transaction_permit"
    : "non_land_transaction";
}

/**
 * resolveRegion 결과 → BusinessRegion 자동 매핑
 */
export function toBusinessRegionType(
  result: RegionResolveResult
): "metro_regulated" | "metro_non_regulated" | "non_metro" {
  if (!result.isMetro) {
    return "non_metro";
  }
  return result.isRegulated ? "metro_regulated" : "metro_non_regulated";
}
