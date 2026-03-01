"use client";

import { useState, useCallback } from "react";

export default function ShareButton() {
  const [showToast, setShowToast] = useState(false);
  const [url, setUrl] = useState("");

  const handleCopy = useCallback(async () => {
    const currentUrl = window.location.href;
    setUrl(currentUrl);

    try {
      await navigator.clipboard.writeText(currentUrl);
    } catch {
      // Fallback for browsers without clipboard API
      const textArea = document.createElement("textarea");
      textArea.value = currentUrl;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }

    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-emerald-600 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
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
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
        결과 공유
      </button>

      {url && (
        <div className="w-full max-w-sm">
          <input
            type="text"
            readOnly
            value={url}
            onClick={(e) => (e.target as HTMLInputElement).select()}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-xs text-gray-600 bg-gray-50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm rounded-xl px-4 py-3 shadow-lg animate-fade-in z-50">
          링크가 복사되었습니다
        </div>
      )}
    </div>
  );
}
