
"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  Users,
  CheckCircle2,
  XCircle,
  CalendarDays,
  TrendingUp,
  UserRound,
  Filter,
  ClipboardList,
} from "lucide-react";

import type {
  AttendanceMember,
  AttendanceEvent,
  AttendanceRecord,
  AttendanceCategory,
} from "../lib/attendanceTypes";

import {
  ATTENDANCE_CATEGORIES,
} from "../lib/attendanceTypes";

type Props = {
  members: AttendanceMember[];
  events: AttendanceEvent[];
  records: AttendanceRecord[];
};

export default function MemberAttendanceTab({
  members,
  events,
  records,
}: Props) {
  const [search, setSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] =
    useState<string | null>(null);

  const [category, setCategory] = useState<
    AttendanceCategory | "all"
  >("all");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const eventMap = useMemo(
    () => new Map(events.map((event) => [event.id, event])),
    [events]
  );

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const event = eventMap.get(record.event_id);

      if (!event) return false;

      if (
        category !== "all" &&
        event.category !== category
      ) {
        return false;
      }

      if (startDate && event.event_date < startDate) {
        return false;
      }

      if (endDate && event.event_date > endDate) {
        return false;
      }

      return true;
    });
  }, [records, eventMap, category, startDate, endDate]);

  const memberSummaries = useMemo(() => {
    return members
      .map((member) => {
        const memberRecords = filteredRecords.filter(
          (record) => record.member_id === member.id
        );

        const totalEvents = memberRecords.length;

        const presentCount = memberRecords.filter(
          (record) => record.is_present
        ).length;

        const absentCount = totalEvents - presentCount;

        const percentage =
          totalEvents > 0
            ? (presentCount / totalEvents) * 100
            : 0;

        return {
          ...member,
          totalEvents,
          presentCount,
          absentCount,
          percentage,
        };
      })
      .filter((member) =>
        member.full_name
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .sort((a, b) =>
        a.full_name.localeCompare(b.full_name)
      );
  }, [members, filteredRecords, search]);

  const selectedMember = members.find(
    (member) => member.id === selectedMemberId
  );

  const selectedMemberRecords = useMemo(() => {
    if (!selectedMemberId) return [];

    return filteredRecords
      .filter(
        (record) => record.member_id === selectedMemberId
      )
      .map((record) => ({
        ...record,
        event: eventMap.get(record.event_id),
      }))
      .sort((a, b) => {
        const dateA = a.event?.event_date || "";
        const dateB = b.event?.event_date || "";
        return dateB.localeCompare(dateA);
      });
  }, [filteredRecords, selectedMemberId, eventMap]);

  const selectedPresent = selectedMemberRecords.filter(
    (record) => record.is_present
  ).length;

  const selectedTotal = selectedMemberRecords.length;

  const selectedAbsent = selectedTotal - selectedPresent;

  const selectedPercentage =
    selectedTotal > 0
      ? (selectedPresent / selectedTotal) * 100
      : 0;

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setStartDate("");
    setEndDate("");
  }

  function formatDate(date: string) {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Users size={20} className="text-[#D9A441]" />

          <h2 className="text-lg font-bold text-white">
            Member Attendance
          </h2>
        </div>

        <p className="text-sm text-gray-500">
          View individual member attendance history and statistics.
        </p>
      </div>

      {/* FILTERS */}
      <div className="rounded-2xl border border-white/10 bg-[#111111] p-4">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={17} className="text-[#D9A441]" />

          <h3 className="text-sm font-semibold text-white">
            Attendance Filters
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member..."
              className="w-full rounded-xl border border-white/10 bg-black px-10 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/50"
            />
          </div>

          <select
            value={category}
            onChange={(e) =>
              setCategory(
                e.target.value as AttendanceCategory | "all"
              )
            }
            className="rounded-xl border border-white/10 bg-black px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
          >
            <option value="all">All Categories</option>

            {ATTENDANCE_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Start date"
            className="rounded-xl border border-white/10 bg-black px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
            className="rounded-xl border border-white/10 bg-black px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
          />
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="mt-3 text-xs font-semibold text-[#D9A441] transition hover:text-[#edbd59]"
        >
          Reset Filters
        </button>
      </div>

      {/* MEMBER DETAILS */}
      {selectedMember ? (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => setSelectedMemberId(null)}
            className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
          >
            <ArrowLeft size={16} />
            Back to Members
          </button>

          <div className="rounded-2xl border border-[#D9A441]/25 bg-gradient-to-br from-[#17140d] to-[#111111] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/10 text-[#D9A441]">
                <UserRound size={23} />
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-[#D9A441]">
                  Member Attendance Profile
                </p>

                <h3 className="mt-1 text-xl font-bold text-white">
                  {selectedMember.full_name}
                </h3>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                label="Total Events"
                value={selectedTotal}
                icon={<CalendarDays size={18} />}
                color="text-white"
              />

              <StatCard
                label="Present"
                value={selectedPresent}
                icon={<CheckCircle2 size={18} />}
                color="text-green-400"
              />

              <StatCard
                label="Absent"
                value={selectedAbsent}
                icon={<XCircle size={18} />}
                color="text-red-400"
              />

              <StatCard
                label="Attendance"
                value={`${selectedPercentage.toFixed(1)}%`}
                icon={<TrendingUp size={18} />}
                color="text-[#D9A441]"
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-gray-400">
                  Attendance Rate
                </span>

                <span className="font-bold text-[#D9A441]">
                  {selectedPercentage.toFixed(1)}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D9A441] transition-all"
                  style={{
                    width: `${selectedPercentage}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* ATTENDANCE HISTORY */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
            <div className="flex items-center gap-2 border-b border-white/10 p-4">
              <ClipboardList
                size={19}
                className="text-[#D9A441]"
              />

              <div>
                <h3 className="font-bold text-white">
                  Attendance History
                </h3>

                <p className="text-xs text-gray-500">
                  Events attended and missed by this member.
                </p>
              </div>
            </div>

            {selectedMemberRecords.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <CalendarDays
                  size={32}
                  className="mx-auto mb-3 text-gray-600"
                />

                <p className="font-semibold text-white">
                  No Attendance Records
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  No records found for the selected filters.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {selectedMemberRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h4 className="font-semibold text-white">
                        {record.event?.title || "Unknown Event"}
                      </h4>

                      <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <CalendarDays size={13} />

                        {formatDate(
                          record.event?.event_date || ""
                        )}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {record.event
                          ? ATTENDANCE_CATEGORIES.find(
                              (item) =>
                                item.value === record.event?.category
                            )?.label || "Other"
                          : "Unknown Category"}
                      </p>
                    </div>

                    {record.is_present ? (
                      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs font-bold text-green-400">
                        <CheckCircle2 size={14} />
                        Present
                      </span>
                    ) : (
                      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400">
                        <XCircle size={14} />
                        Absent
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* MEMBER LIST */
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white">
                Club Members
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Select a member to view their attendance.
              </p>
            </div>

            <span className="rounded-full bg-[#D9A441]/10 px-3 py-1.5 text-xs font-bold text-[#D9A441]">
              {memberSummaries.length} Members
            </span>
          </div>

          {memberSummaries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#111111] px-5 py-12 text-center">
              <Users
                size={34}
                className="mx-auto mb-3 text-gray-600"
              />

              <p className="font-semibold text-white">
                No Members Found
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {memberSummaries.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() =>
                    setSelectedMemberId(member.id)
                  }
                  className="group rounded-2xl border border-white/10 bg-[#111111] p-5 text-left transition hover:border-[#D9A441]/40 hover:bg-[#151515]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                      <UserRound size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-bold text-white">
                        {member.full_name}
                      </h4>

                      <p className="mt-1 text-xs text-gray-500">
                        {member.totalEvents} Recorded Events
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-white/5 p-2.5">
                      <p className="text-xs text-gray-500">
                        Total
                      </p>

                      <p className="mt-1 font-bold text-white">
                        {member.totalEvents}
                      </p>
                    </div>

                    <div className="rounded-lg bg-green-500/10 p-2.5">
                      <p className="text-xs text-green-400">
                        Present
                      </p>

                      <p className="mt-1 font-bold text-green-400">
                        {member.presentCount}
                      </p>
                    </div>

                    <div className="rounded-lg bg-red-500/10 p-2.5">
                      <p className="text-xs text-red-400">
                        Absent
                      </p>

                      <p className="mt-1 font-bold text-red-400">
                        {member.absentCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-gray-500">
                        Attendance
                      </span>

                      <span className="font-bold text-[#D9A441]">
                        {member.percentage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#D9A441]"
                        style={{
                          width: `${member.percentage}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-xs font-semibold text-gray-500 transition group-hover:text-[#D9A441]">
                      View Attendance History
                    </span>

                    <span className="text-[#D9A441]">→</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-3">
      <div className={color}>{icon}</div>

      <p className="mt-2 text-xs text-gray-500">{label}</p>

      <p className={`mt-1 text-xl font-bold ${color}`}>
        {value}
      </p>
    </div>
  );
}
