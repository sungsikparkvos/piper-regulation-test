"use client";

import type { RegulationOutput, RegulationInput, RegulationValue } from "@/lib/regulation/types";
import {
  BORROWER_OPTIONS,
  PROPERTY_OPTIONS_HOUSEHOLD,
  PROPERTY_OPTIONS_BUSINESS_HOUSING,
  PROPERTY_OPTIONS_BUSINESS_NON_HOUSING,
  PROPERTY_OPTIONS_BUSINESS_ALL,
  HOUSING_PRICE_OPTIONS,
  LOAN_PURPOSE_OPTIONS,
  REGION_HOUSING_OPTIONS,
  REGION_NON_HOUSING_OPTIONS,
  BUSINESS_REGION_OPTIONS,
} from "@/lib/regulation/constants";

interface RegulationResultProps {
  result: RegulationOutput;
  input: RegulationInput;
}

const REGULATION_LABELS: Record<keyof RegulationOutput, string> = {
  ltv: "LTV",
  loanLimit: "대출한도",
  dti: "DTI",
  dsr: "DSR",
  rti: "RTI",
  moveIn: "전입의무",
  totalLoanCap: "대출총량규제",
};

function formatValue(val: RegulationValue): {
  text: string;
  color: "green" | "gray" | "red" | "orange";
  note?: string;
} {
  switch (val.type) {
    case "percent":
      return { text: `${val.value}%`, color: "green", note: val.note };
    case "amount":
      return { text: `${val.value}${val.unit}`, color: "green" };
    case "ratio":
      return { text: `${val.value}배`, color: "green" };
    case "period":
      return { text: val.value, color: "green" };
    case "restricted":
      return { text: "규제있음", color: "orange" };
    case "none":
      return { text: "규제없음", color: "gray" };
    case "blocked":
      return { text: "대출불가", color: "red" };
  }
}

function getInputLabel(input: RegulationInput): { label: string; value: string }[] {
  const summaries: { label: string; value: string }[] = [];

  // 차주
  const borrower = BORROWER_OPTIONS.find((o) => o.value === input.borrower);
  summaries.push({ label: "차주 유형", value: borrower?.label ?? input.borrower });

  // 담보부동산
  const allPropertyOptions = [
    ...PROPERTY_OPTIONS_HOUSEHOLD,
    ...PROPERTY_OPTIONS_BUSINESS_HOUSING,
    ...PROPERTY_OPTIONS_BUSINESS_NON_HOUSING,
    ...PROPERTY_OPTIONS_BUSINESS_ALL,
  ];
  const property = allPropertyOptions.find((o) => o.value === input.property);
  summaries.push({ label: "담보부동산", value: property?.label ?? input.property });

  // 대출목적
  const purpose = LOAN_PURPOSE_OPTIONS.find((o) => o.value === input.loanPurpose);
  summaries.push({ label: "대출목적", value: purpose?.label ?? input.loanPurpose });

  // 주택시가
  if (input.housingPrice !== "not_applicable") {
    const price = HOUSING_PRICE_OPTIONS.find((o) => o.value === input.housingPrice);
    summaries.push({ label: "주택시가", value: price?.label ?? input.housingPrice });
  }

  // 지역
  if (input.regionHousing !== "not_applicable") {
    const region = REGION_HOUSING_OPTIONS.find((o) => o.value === input.regionHousing);
    summaries.push({ label: "지역", value: region?.label ?? input.regionHousing });
  } else if (input.regionNonHousing !== "not_applicable") {
    const region = REGION_NON_HOUSING_OPTIONS.find((o) => o.value === input.regionNonHousing);
    summaries.push({ label: "지역", value: region?.label ?? input.regionNonHousing });
  } else if (input.businessRegion !== "not_applicable") {
    const region = BUSINESS_REGION_OPTIONS.find((o) => o.value === input.businessRegion);
    summaries.push({ label: "지역", value: region?.label ?? input.businessRegion });
  }

  return summaries;
}

function getCardClasses(color: "green" | "gray" | "red" | "orange"): string {
  switch (color) {
    case "green":
      return "rounded-xl border-2 border-emerald-400 bg-white p-4 text-center";
    case "orange":
      return "rounded-xl border-2 border-orange-300 bg-orange-50 p-4 text-center";
    case "red":
      return "rounded-xl border-2 border-red-300 bg-red-50 p-4 text-center";
    case "gray":
      return "rounded-xl border border-gray-200 bg-gray-50 p-4 text-center";
  }
}

function getLabelClasses(color: "green" | "gray" | "red" | "orange"): string {
  switch (color) {
    case "green":
      return "text-sm font-medium text-gray-700 mb-1";
    case "orange":
      return "text-sm font-medium text-orange-600 mb-1";
    case "red":
      return "text-sm font-medium text-red-600 mb-1";
    case "gray":
      return "text-sm font-medium text-gray-400 mb-1";
  }
}

function getValueClasses(color: "green" | "gray" | "red" | "orange"): string {
  switch (color) {
    case "green":
      return "text-2xl font-bold text-emerald-600";
    case "orange":
      return "text-2xl font-bold text-orange-700";
    case "red":
      return "text-2xl font-bold text-red-700";
    case "gray":
      return "text-base text-gray-400";
  }
}

function RegulationCard({ field, result }: { field: keyof RegulationOutput; result: RegulationOutput }) {
  const val = result[field];
  const formatted = formatValue(val);
  const label = REGULATION_LABELS[field];

  return (
    <div className={getCardClasses(formatted.color)}>
      <p className={getLabelClasses(formatted.color)}>{label}</p>
      <p className={getValueClasses(formatted.color)}>{formatted.text}</p>
      {formatted.note && (
        <p className="text-xs text-gray-500 mt-1">{formatted.note}</p>
      )}
    </div>
  );
}

export default function RegulationResult({
  result,
  input,
}: RegulationResultProps) {
  const isBlocked = result.ltv.type === "blocked";
  const inputSummary = getInputLabel(input);

  if (isBlocked) {
    return (
      <div className="animate-fade-in">
        {/* Blocked UI */}
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 sm:p-8 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-red-800">대출 불가</h2>
              <p className="text-sm text-red-600">
                해당 조건에서는 부동산 담보대출이 불가합니다.
              </p>
            </div>
          </div>
          <p className="text-sm text-red-700 bg-red-100 rounded-xl p-4">
            LTV 0% 적용으로 대출 취급이 제한됩니다.
          </p>
        </div>

        {/* Input summary */}
        <InputSummary items={inputSummary} />

        {/* Disclaimer */}
        <Disclaimer />
      </div>
    );
  }

  // Build active regulations summary
  const fields: (keyof RegulationOutput)[][] = [
    ["ltv", "loanLimit"],
    ["dti", "dsr", "rti"],
    ["moveIn", "totalLoanCap"],
  ];

  const activeRegulations: string[] = [];
  for (const row of fields) {
    for (const field of row) {
      const val = result[field];
      const formatted = formatValue(val);
      if (formatted.color !== "gray") {
        activeRegulations.push(`${REGULATION_LABELS[field]} ${formatted.text}`);
      }
    }
  }
  const activeRegulationsSummary = activeRegulations.join(", ");

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 leading-tight">
          고객님의 담보대출에<br />적용되는 종합 규제 결과에요
        </h2>
      </div>

      {/* Regulation cards grid — 2+3+2 layout */}
      <div className="space-y-3 mb-6">
        {/* Row 1: 2 columns */}
        <div className="grid grid-cols-2 gap-3">
          <RegulationCard field="ltv" result={result} />
          <RegulationCard field="loanLimit" result={result} />
        </div>
        {/* Row 2: 3 columns */}
        <div className="grid grid-cols-3 gap-3">
          <RegulationCard field="dti" result={result} />
          <RegulationCard field="dsr" result={result} />
          <RegulationCard field="rti" result={result} />
        </div>
        {/* Row 3: 2 columns */}
        <div className="grid grid-cols-2 gap-3">
          <RegulationCard field="moveIn" result={result} />
          <RegulationCard field="totalLoanCap" result={result} />
        </div>
      </div>

      {/* Summary banner */}
      {activeRegulations.length > 0 && (
        <div className="bg-emerald-50 rounded-xl p-4 mb-8 text-center">
          <p className="text-sm text-gray-700">
            고객님의 대출은 <span className="font-bold text-emerald-700">{activeRegulationsSummary}</span>의 규제가 적용돼요.
          </p>
        </div>
      )}

      {/* Input summary */}
      <InputSummary items={inputSummary} />

      {/* Disclaimer */}
      <Disclaimer />
    </div>
  );
}

function InputSummary({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-900 mb-1">어떻게 산정된 규제인가요?</h3>
      <p className="text-sm text-gray-500 mb-5">내 담보대출이 아래에 해당되기 때문이에요.</p>
      <div className="relative pl-8">
        {/* Vertical green line */}
        <div className="absolute left-3 top-3 bottom-3 w-0.5 border-l-2 border-dashed border-emerald-300" />
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.label} className="relative flex items-center gap-3">
              {/* Green checkmark */}
              <div className="absolute -left-8 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center z-10">
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              {/* Card */}
              <div className="flex-1 bg-white border border-gray-200 rounded-xl p-3.5 flex items-center gap-3">
                <span className="text-gray-900 font-medium">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Disclaimer() {
  return (
    <div className="flex items-start gap-2 p-4 bg-amber-50 border border-amber-200 rounded-xl">
      <span className="text-amber-500 text-base mt-0.5">⚠️</span>
      <p className="text-xs text-amber-700 leading-relaxed">
        본 진단은 참고용이며 실제 금융기관 대출 조건과 다를 수 있습니다.
        정확한 대출 조건은 해당 금융기관에 직접 확인하시기 바랍니다.
      </p>
    </div>
  );
}
