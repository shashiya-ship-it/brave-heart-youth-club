
"use client";

import {
  CalendarCheck,
  RefreshCw,
  Plus,
  ShieldCheck,
} from "lucide-react";

type Props = {
  onRefresh: () => void;
  onNewEvent: () => void;
  loading?: boolean;
};

export default function AttendanceHeader({
  onRefresh,
  onNewEvent,
  loading = false,
}: Props) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D9A441]">
          BRAVE HEART YOUTH CLUB
        </p>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10">
            <CalendarCheck className="text-[#D9A441]" size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-black text-[#F5F1E8] sm:text-3xl">
              Attendance Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage monthly meetings and community work attendance.
            </p>
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2">
          <ShieldCheck size={14} className="text-[#D9A441]" />
          <span className="text-xs font-semibold text-[#D9A441]">
            Admin Attendance Control
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

        <button
          type="button"
          onClick={onNewEvent}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5e]"
        >
          <Plus size={17} />
          Create Attendance
        </button>
      </div>
    </div>
  );
}
