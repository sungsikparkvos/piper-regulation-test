"use client";

import { useState } from "react";
import type { BorrowerType, PropertyType } from "@/lib/regulation/types";
import { getPropertyOptionsForBorrower } from "@/lib/regulation/constants";

interface PropertySelectorProps {
  borrower: BorrowerType;
  value: PropertyType | null;
  onChange: (v: PropertyType) => void;
}

export default function PropertySelector({
  borrower,
  value,
  onChange,
}: PropertySelectorProps) {
  const [tooltipOpen, setTooltipOpen] = useState<string | null>(null);
  const options = getPropertyOptionsForBorrower(borrower);

  return (
    <div className="animate-fade-in">
      <h2 className="text-lg font-bold text-gray-900 mb-1">
        담보부동산 유형 선택
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        담보로 제공할 부동산의 유형을 선택하세요
      </p>

      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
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
