"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, Suspense } from "react";
import type {
  RegulationInput,
  BorrowerType,
  PropertyType,
  LoanPurpose,
  HousingPrice,
  RegionTypeHousing,
  RegionTypeNonHousing,
  BusinessRegion,
} from "@/lib/regulation/types";
import { evaluate } from "@/lib/regulation/engine";
import RegulationResult from "@/components/regulation/RegulationResult";
import ShareButton from "@/components/regulation/ShareButton";

function ResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const input = useMemo((): RegulationInput | null => {
    const borrower = searchParams.get("borrower") as BorrowerType | null;
    const property = searchParams.get("property") as PropertyType | null;
    const purpose = searchParams.get("purpose") as LoanPurpose | null;
    const price = (searchParams.get("price") ?? "not_applicable") as HousingPrice;
    const regionHousing = (searchParams.get("regionHousing") ?? "not_applicable") as RegionTypeHousing;
    const regionNonHousing = (searchParams.get("regionNonHousing") ?? "not_applicable") as RegionTypeNonHousing;
    const businessRegion = (searchParams.get("businessRegion") ?? "not_applicable") as BusinessRegion;

    if (!borrower || !property || !purpose) {
      return null;
    }

    return {
      borrower,
      property,
      housingPrice: price,
      loanPurpose: purpose,
      regionHousing,
      regionNonHousing,
      businessRegion,
    };
  }, [searchParams]);

  if (!input) {
    router.replace("/regulation");
    return null;
  }

  const result = evaluate(input);

  return (
    <div className="min-h-screen bg-white">
      {/* Header with gradient */}
      <header className="bg-gradient-to-b from-emerald-100 via-emerald-50 to-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-4">
            <button onClick={() => router.back()} className="p-1 text-gray-600 hover:text-gray-900">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-base font-bold text-gray-900">나의 규제결과</h1>
            <button onClick={() => router.push("/")} className="p-1 text-gray-600 hover:text-gray-900">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <RegulationResult result={result} input={input} />

        {/* Share button */}
        <div className="mt-6 flex justify-center">
          <ShareButton />
        </div>

        {/* Back button */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => router.push("/regulation")}
            className="px-8 py-3 rounded-xl text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-600 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            다시 진단하기
          </button>
        </div>
      </main>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-gray-500">로딩 중...</div>
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
