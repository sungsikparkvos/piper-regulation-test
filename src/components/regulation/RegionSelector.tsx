"use client";

import { useState } from "react";
import type {
  RegionTypeHousing,
  RegionTypeNonHousing,
  BusinessRegion,
  SelectOption,
} from "@/lib/regulation/types";
import {
  REGION_HOUSING_OPTIONS,
  REGION_NON_HOUSING_OPTIONS,
  BUSINESS_REGION_OPTIONS,
} from "@/lib/regulation/constants";
import AddressInput from "./AddressInput";
import {
  type RegionResolveResult,
  toHousingRegionType,
  toNonHousingRegionType,
  toBusinessRegionType,
} from "@/lib/regulation/region-resolver";

type RegionSelectorProps =
  | {
      type: "housing";
      value: RegionTypeHousing | null;
      onChange: (v: RegionTypeHousing) => void;
      onAddressResolve?: (result: RegionResolveResult) => void;
    }
  | {
      type: "non_housing";
      value: RegionTypeNonHousing | null;
      onChange: (v: RegionTypeNonHousing) => void;
      onAddressResolve?: (result: RegionResolveResult) => void;
    }
  | {
      type: "business";
      value: BusinessRegion | null;
      onChange: (v: BusinessRegion) => void;
      onAddressResolve?: (result: RegionResolveResult) => void;
    };

export default function RegionSelector(props: RegionSelectorProps) {
  const [tooltipOpen, setTooltipOpen] = useState<string | null>(null);

  let options: SelectOption<string>[];
  let currentValue: string | null;
  let handleChange: (v: string) => void;

  switch (props.type) {
    case "housing":
      options = REGION_HOUSING_OPTIONS;
      currentValue = props.value;
      handleChange = (v) => props.onChange(v as RegionTypeHousing);
      break;
    case "non_housing":
      options = REGION_NON_HOUSING_OPTIONS;
      currentValue = props.value;
      handleChange = (v) => props.onChange(v as RegionTypeNonHousing);
      break;
    case "business":
      options = BUSINESS_REGION_OPTIONS;
      currentValue = props.value;
      handleChange = (v) => props.onChange(v as BusinessRegion);
      break;
  }

  const handleAddressResolve = (result: RegionResolveResult) => {
    if (!result.normalizedAddress) return;

    switch (props.type) {
      case "housing": {
        const regionType = toHousingRegionType(result, false);
        props.onChange(regionType);
        break;
      }
      case "non_housing": {
        const regionType = toNonHousingRegionType(result);
        props.onChange(regionType);
        break;
      }
      case "business": {
        const regionType = toBusinessRegionType(result);
        props.onChange(regionType);
        break;
      }
    }

    props.onAddressResolve?.(result);
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-lg font-bold text-gray-900 mb-1">지역 선택</h2>
      <p className="text-sm text-gray-500 mb-5">
        담보부동산이 위치한 지역을 선택하세요
      </p>

      {/* 주소 자동 감지 */}
      <AddressInput onResolve={handleAddressResolve} />

      {/* 구분선 */}
      <div className="flex items-center gap-4 my-5">
        <div className="border-t border-gray-200 flex-1" />
        <span className="text-sm text-gray-400">또는 직접 선택</span>
        <div className="border-t border-gray-200 flex-1" />
      </div>

      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = currentValue === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleChange(option.value)}
              className={`relative text-left p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-emerald-500 bg-emerald-50 shadow-md"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm"
              }`}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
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
                </div>
              )}

              <div className="flex items-start gap-2 pr-6">
                {option.icon && <span className="text-xl">{option.icon}</span>}
                <span
                  className={`text-sm font-semibold ${isSelected ? "text-emerald-700" : "text-gray-900"}`}
                >
                  {option.label}
                </span>

                <div className="relative">
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTooltipOpen(
                        tooltipOpen === option.value ? null : option.value
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        setTooltipOpen(
                          tooltipOpen === option.value ? null : option.value
                        );
                      }
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </span>
                  {tooltipOpen === option.value && (
                    <div className="absolute z-10 left-0 top-6 w-56 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg">
                      {option.description}
                      <div className="absolute -top-1 left-2 w-2 h-2 bg-gray-900 rotate-45" />
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-1.5 text-xs text-gray-500">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
