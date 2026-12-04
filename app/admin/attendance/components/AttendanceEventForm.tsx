
"use client";

import { useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Plus,
  X,
  Loader2,
} from "lucide-react";

import {
  ATTENDANCE_CATEGORIES,
  type AttendanceEventFormData,
} from "../lib/attendanceTypes";

type Props = {
  onSubmit: (data: AttendanceEventFormData) => Promise<{
    success: boolean;
    error?: string;
  }>;
  onCancel: () => void;
  saving: boolean;
};

export default function AttendanceEventForm({
  onSubmit,
  onCancel,
  saving,
}: Props) {
  const [form, setForm] = useState<AttendanceEventFormData>({
    title: "",
    category: "monthly_meeting",
    event_date: new Date().toLocaleDateString("en-CA"),
    description: "",
  });

  const [error, setError] = useState("");

  function updateField<K extends keyof AttendanceEventFormData>(
    field: K,
    value: AttendanceEventFormData[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Please enter an event name.");
      return;
    }

    if (!form.event_date) {
      setError("Please select an event date.");
      return;
    }

    const result = await onSubmit(form);

    if (!result.success) {
      setError(result.error || "Unable to create attendance event.");
    }
  }

  return (
    <div className="rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-5 sm:p-7">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A441]/10">
            <CalendarDays className="text-[#D9A441]" size={23} />
          </div>

          <h3 className="text-xl font-bold text-[#F5F1E8]">
            Create Attendance Event
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Create a meeting or community activity attendance session.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500/40 hover:text-red-400"
          aria-label="Close form"
        >
          <X size={19} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-300">
            Event Name *
          </label>

          <div className="relative">
            <ClipboardList
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A441]"
              size={18}
            />

            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. December Monthly Meeting"
              maxLength={150}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080808] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/60"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Event Category *
            </label>

            <select
              value={form.category}
              onChange={(e) =>
                updateField(
                  "category",
                  e.target.value as AttendanceEventFormData["category"]
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3.5 text-sm text-white outline-none focus:border-[#D9A441]/60"
            >
              {ATTENDANCE_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Event Date *
            </label>

            <div className="relative">
              <CalendarDays
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A441]"
                size={17}
              />

              <input
                type="date"
                value={form.event_date}
                onChange={(e) =>
                  updateField("event_date", e.target.value)
                }
                required
                className="w-full rounded-xl border border-white/10 bg-[#080808] py-3.5 pl-11 pr-3 text-sm text-white outline-none focus:border-[#D9A441]/60 [color-scheme:dark]"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-300">
            Description
            <span className="ml-2 text-xs font-normal text-gray-500">
              (Optional)
            </span>
          </label>

          <div className="relative">
            <FileText
              className="absolute left-4 top-4 text-[#D9A441]"
              size={17}
            />

            <textarea
              value={form.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
              placeholder="Add event details..."
              rows={3}
              maxLength={1000}
              className="w-full resize-y rounded-xl border border-white/10 bg-[#080808] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#D9A441]/60"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-[#D9A441]/15 bg-[#D9A441]/5 p-4">
          <p className="text-xs leading-6 text-gray-400">
            <span className="font-bold text-[#D9A441]">
              Attendance Snapshot:
            </span>{" "}
            When you create this event, the currently approved members
            will automatically be added to its attendance list.
            You can then mark the members who are present.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-gray-300 transition hover:border-white/30 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}

            {saving ? "Creating..." : "Create Attendance"}
          </button>
        </div>
      </form>
    </div>
  );
}
