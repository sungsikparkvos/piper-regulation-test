"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  resolveRegion,
  type RegionResolveResult,
} from "@/lib/regulation/region-resolver";

interface AddressInputProps {
  onResolve: (result: RegionResolveResult) => void;
}

export default function AddressInput({ onResolve }: AddressInputProps) {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<RegionResolveResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setAddress(value);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (!value.trim()) {
        setResult(null);
        return;
      }

      timerRef.current = setTimeout(() => {
        const resolved = resolveRegion(value);
        setResult(resolved);
        onResolve(resolved);
      }, 300);
    },
    [onResolve]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          value={address}
          onChange={handleChange}
          placeholder="주소를 입력하세요 (예: 서울시 강남구)"
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
        />
      </div>

      {result && result.normalizedAddress && (
        <div className="mt-3 flex flex-wrap gap-2 items-center">
          {result.isMetro ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
              수도권
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
              비수도권
            </span>
          )}

          {result.isSpeculation && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-200 text-red-800">
              투기지역
            </span>
          )}

          {result.isRegulated && !result.isSpeculation && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
              규제지역
            </span>
          )}

          {result.isLandTransactionPermit && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
              토지거래허가구역
            </span>
          )}

          {result.isMetro && !result.isRegulated && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
              비규제지역
            </span>
          )}

          {result.matchedArea && (
            <span className="text-xs text-gray-500">
              매칭: {result.matchedArea}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
