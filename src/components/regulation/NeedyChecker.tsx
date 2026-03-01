"use client";

import { useState, useEffect } from "react";
import {
  checkNeedyStatus,
  formatManwon,
  type NeedyResult,
} from "@/lib/regulation/needy-resolver";
import { NEEDY_REQUIREMENTS } from "@/lib/regulation/constants";

interface NeedyCheckerProps {
  isSpeculationArea: boolean;
  onResult: (isNeedy: boolean) => void;
}

export default function NeedyChecker({
  isSpeculationArea,
  onResult,
}: NeedyCheckerProps) {
  const [income, setIncome] = useState("");
  const [price, setPrice] = useState("");
  const [isNonOwner, setIsNonOwner] = useState(false);
  const [result, setResult] = useState<NeedyResult | null>(null);

  const standard = isSpeculationArea ? "speculation" : "overheated";
  const req = NEEDY_REQUIREMENTS[standard];

  useEffect(() => {
    if (!income && !price && !isNonOwner) return;

    const incomeVal = income ? parseInt(income, 10) : 0;
    const priceVal = price ? parseInt(price, 10) : 0;
    if (isNaN(incomeVal) || isNaN(priceVal)) return;

    const needyResult = checkNeedyStatus(
      { annualIncome: incomeVal, housingPrice: priceVal, isNonOwner },
      isSpeculationArea
    );

    setResult(needyResult);
    onResult(needyResult.isNeedy);
  }, [income, price, isNonOwner, isSpeculationArea, onResult]);

  return (
    <div className="animate-fade-in">
      <h2 className="text-lg font-bold text-gray-900 mb-1">
        서민실수요자 판별
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        규제지역 내 서민실수요자 해당 여부를 확인합니다
      </p>

      <div className="space-y-4">
        {/* 부부합산 연소득 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            부부합산 연소득
          </label>
          <div className="relative">
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="예: 8000"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
              만원
            </span>
          </div>
        </div>

        {/* 주택가격 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            주택가격
          </label>
          <div className="relative">
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="예: 60000"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
              만원
            </span>
          </div>
        </div>

        {/* 무주택 여부 */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isNonOwner}
              onChange={(e) => setIsNonOwner(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                isNonOwner
                  ? "bg-emerald-500 border-emerald-500"
                  : "border-gray-300 bg-white"
              }`}
            >
              {isNonOwner && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700">
              현재 무주택자입니다
            </span>
          </label>
        </div>
      </div>

      {/* 적용 기준 */}
      <div className="mt-4 p-3 bg-gray-50 rounded-xl">
        <p className="text-xs text-gray-500">
          적용 기준:{" "}
          <span className="font-medium text-gray-700">
            {isSpeculationArea ? "투기지역 기준" : "조정대상지역 기준"}
          </span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          소득 {formatManwon(req.maxIncome)} 이하, 가격{" "}
          {formatManwon(req.maxPrice)} 이하, 무주택
        </p>
      </div>

      {/* 결과 */}
      {result && (income || price || isNonOwner) && (
        <div
          className={`mt-4 p-4 rounded-xl border ${
            result.isNeedy
              ? "bg-emerald-50 border-emerald-200"
              : "bg-orange-50 border-orange-200"
          }`}
        >
          <p
            className={`text-sm font-semibold ${
              result.isNeedy ? "text-emerald-700" : "text-orange-700"
            }`}
          >
            {result.isNeedy
              ? "✅ 서민실수요자에 해당합니다"
              : "❌ 서민실수요자에 해당하지 않습니다"}
          </p>
          {result.isNeedy ? (
            <p className="text-xs text-emerald-600 mt-1">LTV/DTI 우대 적용</p>
          ) : (
            result.failReasons.length > 0 && (
              <ul className="mt-2 space-y-1">
                {result.failReasons.map((reason, i) => (
                  <li key={i} className="text-xs text-orange-600">
                    • {reason}
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
      )}
    </div>
  );
}
