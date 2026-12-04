
"use client";

import {
  CalendarDays,
  Clock,
  Users,
  CheckCircle2,
  Trash2,
  ClipboardList,
  Search,
} from "lucide-react";

import type {
  AttendanceEvent,
  AttendanceRecord,
} from "../lib/attendanceTypes";

import {
  getCategoryLabel,
  formatAttendanceDate,
} from "../lib/attendanceHelpers";

type Props = {
  events: AttendanceEvent[];
  records: AttendanceRecord[];
  selectedEventId: string | null;
  onSelect: (event: AttendanceEvent) => void;
  onDelete: (eventId: string) => void;
};

export default function AttendanceHistory({
  events,
  records,
  selectedEventId,
  onSelect,
  onDelete,
}: Props) {
  const [search, setSearch] = React.useState("");

  const filteredEvents = events.filter((event) =>
    `${event.title} ${getCategoryLabel(event.category)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function getEventCounts(eventId: string) {
    const eventRecords = records.filter(
      (record) => record.event_id === eventId
    );

    const present = eventRecords.filter(
      (record) => record.is_present
    ).length;

    return {
      total: eventRecords.length,
      present,
      absent: eventRecords.length - present,
    };
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111111]">
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A441]/10">
            <Clock className="text-[#D9A441]" size={22} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">
              Attendance History
            </h3>
            <p className="text-xs text-gray-500">
              View previous attendance events and records.
            </p>
          </div>
        </div>

        <div className="relative mt-5">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attendance events..."
            className="w-full rounded-xl border border-white/10 bg-[#080808] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#D9A441]/50"
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <ClipboardList
            size={38}
            className="mx-auto mb-3 text-gray-600"
          />

          <h4 className="font-semibold text-white">
            No Attendance Events Found
          </h4>

          <p className="mt-2 text-sm text-gray-500">
            Create an attendance event to start recording member attendance.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {filteredEvents.map((event) => {
            const counts = getEventCounts(event.id);
            const isSelected = selectedEventId === event.id;

            return (
              <div
                key={event.id}
                className={`p-5 transition sm:px-6 ${
                  isSelected
                    ? "bg-[#D9A441]/[0.06]"
                    : "hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => onSelect(event)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/10">
                        <CalendarDays
                          size={20}
                          className="text-[#D9A441]"
                        />
                      </div>

                      <div className="min-w-0">
                        <h4 className="truncate font-bold text-white">
                          {event.title}
                        </h4>

                        <p className="mt-1 text-xs text-[#D9A441]">
                          {getCategoryLabel(event.category)}
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                          <CalendarDays size={13} />
                          {formatAttendanceDate(event.event_date)}
                        </p>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex gap-3">
                      <div className="text-center">
                        <p className="text-lg font-bold text-white">
                          {counts.total}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          Members
                        </p>
                      </div>

                      <div className="text-center">
                        <p className="text-lg font-bold text-green-400">
                          {counts.present}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          Present
                        </p>
                      </div>

                      <div className="text-center">
                        <p className="text-lg font-bold text-red-400">
                          {counts.absent}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          Absent
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete "${event.title}" and all its attendance records? This action cannot be undone.`
                          )
                        ) {
                          onDelete(event.id);
                        }
                      }}
                      className="rounded-lg border border-red-500/20 p-2.5 text-red-400 transition hover:bg-red-500/10"
                      title="Delete event"
                      aria-label={`Delete ${event.title}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                {isSelected && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                    <CheckCircle2 size={15} />
                    Selected for attendance management
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// React namespace import
import React from "react";
