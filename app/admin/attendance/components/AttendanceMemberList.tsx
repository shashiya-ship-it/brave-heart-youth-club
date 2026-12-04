
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Save,
  Loader2,
  UserCheck,
  UserX,
} from "lucide-react";

import type {
  AttendanceEvent,
  AttendanceRecord,
} from "../lib/attendanceTypes";

type Props = {
  event: AttendanceEvent | null;
  records: AttendanceRecord[];
  onSave: (
    eventId: string,
    attendance: {
      member_id: string;
      is_present: boolean;
    }[]
  ) => Promise<{ success: boolean; error?: string }>;
  saving: boolean;
};

export default function AttendanceMemberList({
  event,
  records,
  onSave,
  saving,
}: Props) {
  const [search, setSearch] = useState("");
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});

  const eventRecords = useMemo(
    () =>
      event
        ? records.filter(
            (record) =>
              record.event_id === event.id && record.member_id !== null
          )
        : [],
    [event, records]
  );

  useEffect(() => {
    if (!event) {
      setAttendance({});
      return;
    }

    const initial: Record<string, boolean> = {};

    eventRecords.forEach((record) => {
      if (record.member_id) {
        initial[record.member_id] = record.is_present;
      }
    });

    setAttendance(initial);
  }, [event?.id, eventRecords]);

  if (!event) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111111] px-6 py-16 text-center">
        <Users size={42} className="mx-auto mb-4 text-[#D9A441]" />

        <h3 className="text-lg font-bold text-white">
          Select an Attendance Event
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Select an event to view and mark member attendance.
        </p>
      </div>
    );
  }

  const presentCount = eventRecords.filter(
    (record) =>
      record.member_id !== null &&
      attendance[record.member_id] === true
  ).length;

  const absentCount = eventRecords.length - presentCount;

  const filteredRecords = eventRecords.filter((record) =>
    record.member_name.toLowerCase().includes(search.toLowerCase())
  );

  function markAll(value: boolean) {
    const updated: Record<string, boolean> = {};

    eventRecords.forEach((record) => {
      if (record.member_id) {
        updated[record.member_id] = value;
      }
    });

    setAttendance(updated);
  }

  async function handleSave() {
    // Safety check: selected event must exist before saving.
    if (!event) return;

    const result = await onSave(
      event.id,
      eventRecords
        .filter(
          (record): record is AttendanceRecord & { member_id: string } =>
            record.member_id !== null
        )
        .map((record) => ({
          member_id: record.member_id,
          is_present: attendance[record.member_id] ?? false,
        }))
    );

    if (!result.success) {
      window.alert(result.error || "Unable to save attendance.");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D9A441]">
              Attendance Register
            </p>

            <h3 className="mt-2 text-xl font-bold text-white">
              {event.title}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {new Date(`${event.event_date}T00:00:00`).toLocaleDateString(
                "en-GB",
                {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                }
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5e] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#080808] p-4">
            <p className="text-xs text-gray-500">Total Members</p>

            <p className="mt-2 text-2xl font-black text-white">
              {eventRecords.length}
            </p>
          </div>

          <div className="rounded-xl border border-green-500/20 bg-[#080808] p-4">
            <p className="text-xs text-gray-500">Present</p>

            <p className="mt-2 text-2xl font-black text-green-400">
              {presentCount}
            </p>
          </div>

          <div className="col-span-2 rounded-xl border border-red-500/20 bg-[#080808] p-4 sm:col-span-1">
            <p className="text-xs text-gray-500">Absent</p>

            <p className="mt-2 text-2xl font-black text-red-400">
              {absentCount}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member name..."
              className="w-full rounded-xl border border-white/10 bg-[#080808] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#D9A441]/50"
            />
          </div>

          <button
            type="button"
            onClick={() => markAll(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-xs font-bold text-green-400 transition hover:bg-green-500/20"
          >
            <UserCheck size={16} />
            Mark All Present
          </button>

          <button
            type="button"
            onClick={() => markAll(false)}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-400 transition hover:bg-red-500/20"
          >
            <UserX size={16} />
            Mark All Absent
          </button>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <Users size={35} className="mx-auto mb-3 text-gray-600" />

          <p className="text-sm text-gray-400">
            {eventRecords.length === 0
              ? "No members were added to this attendance event."
              : "No matching members found."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {filteredRecords.map((record, index) => {
            const memberId = record.member_id!;

            const isPresent = attendance[memberId] ?? false;

            return (
              <div
                key={memberId}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-white/[0.02] sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 text-sm font-bold text-[#D9A441]">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {record.member_name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Club Member
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAttendance((previous) => ({
                      ...previous,
                      [memberId]: !isPresent,
                    }))
                  }
                  className={`flex min-w-[125px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    isPresent
                      ? "border border-green-500/20 bg-green-500/10 text-green-400 hover:bg-red-500/10 hover:text-red-400"
                      : "border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-green-500/10 hover:text-green-400"
                  }`}
                >
                  {isPresent ? (
                    <>
                      <CheckCircle2 size={16} />
                      Present
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Absent
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-white/10 bg-[#080808] p-4">
        <p className="text-center text-xs leading-6 text-gray-500">
          Mark the members who attended this event and save the attendance
          register. Changes are not permanent until you save.
        </p>
      </div>
    </section>
  );
}
