"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import type {
  BorrowerType,
  PropertyType,
  LoanPurpose,
  HousingPrice,
  RegionTypeHousing,
  RegionTypeNonHousing,
  BusinessRegion,
} from "@/lib/regulation/types";
import {
  isBusinessBorrower,
  needsHousingPrice,
} from "@/lib/regulation/constants";
import type { RegionResolveResult } from "@/lib/regulation/region-resolver";
import StepProgress from "@/components/regulation/StepProgress";
import BorrowerSelector from "@/components/regulation/BorrowerSelector";
import PropertySelector from "@/components/regulation/PropertySelector";
import PurposeSelector from "@/components/regulation/PurposeSelector";
import PriceSelector from "@/components/regulation/PriceSelector";
import RegionSelector from "@/components/regulation/RegionSelector";
import NeedyChecker from "@/components/regulation/NeedyChecker";

interface FormState {
  borrower: BorrowerType | null;
  property: PropertyType | null;
  purpose: LoanPurpose | null;
  price: HousingPrice | null;
  regionHousing: RegionTypeHousing | null;
  regionNonHousing: RegionTypeNonHousing | null;
  businessRegion: BusinessRegion | null;
}

const INITIAL_STATE: FormState = {
  borrower: null,
  property: null,
  purpose: null,
  price: null,
  regionHousing: null,
  regionNonHousing: null,
  businessRegion: null,
};

type StepId = "borrower" | "property" | "purpose" | "price" | "region" | "needy";

interface StepDef {
  id: StepId;
  label: string;
}

export default function RegulationPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSpeculationArea, setIsSpeculationArea] = useState(false);

  // Whether the needy checker step is needed
  const needsNeedyCheck =
    form.borrower === "household" &&
    form.property !== null &&
    form.property !== "non_housing" &&
    (form.regionHousing === "metro_regulated_non_needy" ||
      form.regionHousing === "metro_regulated_needy");

  // Determine which steps are active based on current selections
  const steps = useMemo((): StepDef[] => {
    const base: StepDef[] = [
      { id: "borrower", label: "차주 유형" },
      { id: "property", label: "담보부동산" },
      { id: "purpose", label: "대출목적" },
    ];

    // Price step: only for household + housing + purchase
    if (
      form.borrower &&
      form.property &&
      form.purpose &&
      needsHousingPrice(form.borrower, form.property, form.purpose)
    ) {
      base.push({ id: "price", label: "주택시가" });
    }

    base.push({ id: "region", label: "지역" });

    // Needy checker step: household + housing + regulated metro
    if (needsNeedyCheck) {
      base.push({ id: "needy", label: "서민실수요자" });
    }

    return base;
  }, [form.borrower, form.property, form.purpose, needsNeedyCheck]);

  const currentStep = steps[currentStepIndex];
  const totalSteps = steps.length;

  // Check if current step has a selection
  const isCurrentStepComplete = useCallback((): boolean => {
    if (!currentStep) return false;
    switch (currentStep.id) {
      case "borrower":
        return form.borrower !== null;
      case "property":
        return form.property !== null;
      case "purpose":
        return form.purpose !== null;
      case "price":
        return form.price !== null;
      case "region":
        if (form.borrower === "household") {
          if (form.property === "non_housing") {
            return form.regionNonHousing !== null;
          }
          return form.regionHousing !== null;
        }
        return form.businessRegion !== null;
      case "needy":
        return true;
      default:
        return false;
    }
  }, [currentStep, form]);

  const handleNext = useCallback(() => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      // Complete - build search params and navigate
      const params = new URLSearchParams();
      if (form.borrower) params.set("borrower", form.borrower);
      if (form.property) params.set("property", form.property);
      if (form.purpose) params.set("purpose", form.purpose);

      // Housing price
      if (
        form.borrower &&
        form.property &&
        form.purpose &&
        needsHousingPrice(form.borrower, form.property, form.purpose) &&
        form.price
      ) {
        params.set("price", form.price);
      } else {
        params.set("price", "not_applicable");
      }

      // Region
      if (form.borrower === "household") {
        if (form.property === "non_housing") {
          params.set("regionNonHousing", form.regionNonHousing ?? "not_applicable");
          params.set("regionHousing", "not_applicable");
          params.set("businessRegion", "not_applicable");
        } else {
          params.set("regionHousing", form.regionHousing ?? "not_applicable");
          params.set("regionNonHousing", "not_applicable");
          params.set("businessRegion", "not_applicable");
        }
      } else {
        params.set("businessRegion", form.businessRegion ?? "not_applicable");
        params.set("regionHousing", "not_applicable");
        params.set("regionNonHousing", "not_applicable");
      }

      router.push(`/regulation/result?${params.toString()}`);
    }
  }, [currentStepIndex, totalSteps, form, router]);

  const handleBack = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  // Handlers that reset downstream selections
  const setBorrower = useCallback((v: BorrowerType) => {
    setForm((prev) => ({
      ...prev,
      borrower: v,
      property: null,
      purpose: null,
      price: null,
      regionHousing: null,
      regionNonHousing: null,
      businessRegion: null,
    }));
    setIsSpeculationArea(false);
  }, []);

  const setProperty = useCallback((v: PropertyType) => {
    setForm((prev) => ({
      ...prev,
      property: v,
      purpose: null,
      price: null,
      regionHousing: null,
      regionNonHousing: null,
      businessRegion: null,
    }));
    setIsSpeculationArea(false);
  }, []);

  const setPurpose = useCallback((v: LoanPurpose) => {
    setForm((prev) => ({
      ...prev,
      purpose: v,
      price: null,
      regionHousing: null,
      regionNonHousing: null,
      businessRegion: null,
    }));
    setIsSpeculationArea(false);
  }, []);

  const setPrice = useCallback((v: HousingPrice) => {
    setForm((prev) => ({
      ...prev,
      price: v,
      regionHousing: null,
    }));
  }, []);

  const setRegionHousing = useCallback((v: RegionTypeHousing) => {
    setForm((prev) => ({ ...prev, regionHousing: v }));
    setIsSpeculationArea(false);
  }, []);

  const setRegionNonHousing = useCallback((v: RegionTypeNonHousing) => {
    setForm((prev) => ({ ...prev, regionNonHousing: v }));
  }, []);

  const setBusinessRegion = useCallback((v: BusinessRegion) => {
    setForm((prev) => ({ ...prev, businessRegion: v }));
  }, []);

  const handleAddressResolve = useCallback((result: RegionResolveResult) => {
    setIsSpeculationArea(result.isSpeculation);
  }, []);

  const handleNeedyResult = useCallback((isNeedy: boolean) => {
    setForm((prev) => ({
      ...prev,
      regionHousing: isNeedy
        ? "metro_regulated_needy"
        : "metro_regulated_non_needy",
    }));
  }, []);

  // Determine region selector type
  const getRegionType = (): "housing" | "non_housing" | "business" => {
    if (form.borrower === "household") {
      if (form.property === "non_housing") return "non_housing";
      return "housing";
    }
    return "business";
  };

  const renderCurrentStep = () => {
    if (!currentStep) return null;

    switch (currentStep.id) {
      case "borrower":
        return <BorrowerSelector value={form.borrower} onChange={setBorrower} />;
      case "property":
        return form.borrower ? (
          <PropertySelector
            borrower={form.borrower}
            value={form.property}
            onChange={setProperty}
          />
        ) : null;
      case "purpose":
        return <PurposeSelector value={form.purpose} onChange={setPurpose} />;
      case "price":
        return <PriceSelector value={form.price} onChange={setPrice} />;
      case "region": {
        const regionType = getRegionType();
        if (regionType === "housing") {
          return (
            <RegionSelector
              type="housing"
              value={form.regionHousing}
              onChange={setRegionHousing}
              onAddressResolve={handleAddressResolve}
            />
          );
        }
        if (regionType === "non_housing") {
          return (
            <RegionSelector
              type="non_housing"
              value={form.regionNonHousing}
              onChange={setRegionNonHousing}
              onAddressResolve={handleAddressResolve}
            />
          );
        }
        return (
          <RegionSelector
            type="business"
            value={form.businessRegion}
            onChange={setBusinessRegion}
            onAddressResolve={handleAddressResolve}
          />
        );
      }
      case "needy":
        return (
          <NeedyChecker
            isSpeculationArea={isSpeculationArea}
            onResult={handleNeedyResult}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStepIndex === totalSteps - 1;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          {currentStepIndex > 0 ? (
            <button onClick={handleBack} className="p-1 text-gray-600 hover:text-gray-900">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          ) : <div className="w-6" />}
          <h1 className="text-base font-bold text-gray-900">나의 대출진단</h1>
          <button onClick={() => router.push("/")} className="p-1 text-gray-600 hover:text-gray-900">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <StepProgress
          currentStep={currentStepIndex + 1}
          totalSteps={totalSteps}
          stepLabels={steps.map((s) => s.label)}
        />

        {/* Step content */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-8">
          {renderCurrentStep()}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6 gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStepIndex === 0}
            className={`flex-1 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              currentStepIndex === 0
                ? "text-gray-300 bg-gray-100 cursor-not-allowed"
                : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-50"
            }`}
          >
            이전
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!isCurrentStepComplete()}
            className={`flex-1 px-8 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              isCurrentStepComplete()
                ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm hover:shadow-md"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isLastStep ? "결과 확인" : "다음"}
          </button>
        </div>
      </main>
    </div>
  );
}
