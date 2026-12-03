
"use client";

import { FilePlus, RefreshCw, FileText } from "lucide-react";
import type { ReportLanguage } from "../lib/reportTypes";

type Props = {
  language: ReportLanguage;
  onLanguageChange: (language: ReportLanguage) => void;
  onNewReport: () => void;
  onRefresh: () => void;
};

export default function ReportHeader({
  language,
  onLanguageChange,
  onNewReport,
  onRefresh,
}: Props) {
  return (
    <div className="flex flex-col gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
          <FileText size={15} />
          Management / Reports
        </div>

        <h1 className="text-3xl font-black text-[#F5F1E8] sm:text-4xl">
          Reports Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-gray-400">
          සමාජයේ කටයුතු සඳහා සූදානම් කළ වාර්තා ආකෘති භාවිතයෙන් වෘත්තීය මට්ටමේ වාර්තා සකස් කරන්න.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-white/10 bg-[#111111] p-1">
          <button
            type="button"
            onClick={() => onLanguageChange("si")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              language === "si"
                ? "bg-[#D9A441] text-black"
                : "text-gray-400 hover:text-white"
            }`}
          >
            සිංහල
          </button>

          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              language === "en"
                ? "bg-[#D9A441] text-black"
                : "text-gray-400 hover:text-white"
            }`}
          >
            English
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm font-bold text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
        >
          <RefreshCw className="mr-2 inline" size={16} />
          Refresh
        </button>

        <button
          type="button"
          onClick={onNewReport}
          className="rounded-xl bg-[#D9A441] px-4 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5e]"
        >
          <FilePlus className="mr-2 inline" size={16} />
          New Report
        </button>
      </div>
    </div>
  );
}
