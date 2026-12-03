
"use client";

import {
  Save,
  CheckCircle2,
  Archive,
  Printer,
  RotateCcw,
} from "lucide-react";

import type { ReportStatus, ReportLanguage } from "../lib/reportTypes";

type Props = {
  language: ReportLanguage;
  status: ReportStatus;
  saving: boolean;
  onStatusChange: (status: ReportStatus) => void;
  onSave: () => void;
  onPrint: () => void;
  onReset: () => void;
};

export default function ReportActions({
  language,
  status,
  saving,
  onStatusChange,
  onSave,
  onPrint,
  onReset,
}: Props) {
  const isSinhala = language === "si";

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111] p-5">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
          Report Controls
        </p>
        <h3 className="mt-1 text-lg font-bold text-[#F5F1E8]">
          {isSinhala ? "වාර්තා ක්‍රියාකාරකම්" : "Report Actions"}
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            onStatusChange("draft");
            onSave();
          }}
          className={`${buttonClass} border-white/10 bg-white/5 text-white/75 hover:border-[#D9A441] hover:text-[#D9A441]`}
        >
          <Save size={16} />
          {isSinhala ? "කෙටුම්පත සුරකින්න" : "Save Draft"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            onStatusChange("completed");
            onSave();
          }}
          className={`${buttonClass} border-green-500/20 bg-green-500/10 text-green-400 hover:bg-green-500/20`}
        >
          <CheckCircle2 size={16} />
          {isSinhala ? "සම්පූර්ණ කරන්න" : "Mark Completed"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            onStatusChange("archived");
            onSave();
          }}
          className={`${buttonClass} border-white/10 bg-white/5 text-white/55 hover:border-white/30 hover:text-white`}
        >
          <Archive size={16} />
          {isSinhala ? "Archive කරන්න" : "Archive"}
        </button>

        <button
          type="button"
          onClick={onPrint}
          className={`${buttonClass} border-[#D9A441]/30 bg-[#D9A441]/10 text-[#D9A441] hover:bg-[#D9A441] hover:text-black`}
        >
          <Printer size={16} />
          {isSinhala ? "Print / PDF" : "Print / PDF"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={onReset}
          className={`${buttonClass} border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10`}
        >
          <RotateCcw size={16} />
          {isSinhala ? "අලුත් කරන්න" : "Start New"}
        </button>
      </div>

      {saving && (
        <p className="mt-3 text-xs text-[#D9A441]">
          {isSinhala ? "සුරකිමින්..." : "Saving report..."}
        </p>
      )}

      <p className="mt-4 text-xs leading-5 text-white/35">
        {isSinhala
          ? "Completed සහ Archive තත්ත්වයන් දත්ත සමුදායේ සුරැකේ."
          : "Draft, Completed and Archived statuses are stored in the database."}
      </p>
    </section>
  );
}
