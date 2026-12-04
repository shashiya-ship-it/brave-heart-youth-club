
"use client";

import { useMemo, useState } from "react";
import {
  FileBarChart,
  Filter,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import type {
  AttendanceEvent,
  AttendanceRecord,
  AttendanceMember,
  AttendanceReportFilters,
  AttendanceReportType,
} from "../lib/attendanceTypes";

import {
  ATTENDANCE_CATEGORIES,
} from "../lib/attendanceTypes";

import {
  getCategoryLabel,
  getEventSummary,
  getMemberSummary,
  formatAttendanceDate,
  getAttendancePercentage,
} from "../lib/attendanceHelpers";

type Props = {
  events: AttendanceEvent[];
  records: AttendanceRecord[];
  members: AttendanceMember[];
  onDownloadPDF: (filters: AttendanceReportFilters) => void;
  onDownloadExcel: (filters: AttendanceReportFilters) => void;
};

export default function AttendanceReports({
  events,
  records,
  members,
  onDownloadPDF,
  onDownloadExcel,
}: Props) {
  const [filters, setFilters] = useState<AttendanceReportFilters>({
    startDate: "",
    endDate: "",
    category: "all",
    memberId: "all",
  });

  const [reportType, setReportType] =
    useState<AttendanceReportType>("events");

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (filters.startDate && event.event_date < filters.startDate) {
        return false;
      }

      if (filters.endDate && event.event_date > filters.endDate) {
        return false;
      }

      if (
        filters.category !== "all" &&
        event.category !== filters.category
      ) {
        return false;
      }

      return true;
    });
  }, [events, filters.startDate, filters.endDate, filters.category]);

  const filteredEventIds = useMemo(
    () => new Set(filteredEvents.map((event) => event.id)),
    [filteredEvents]
  );

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (!filteredEventIds.has(record.event_id)) return false;

      if (
        filters.memberId !== "all" &&
        record.member_id !== filters.memberId
      ) {
        return false;
      }

      return true;
    });
  }, [records, filteredEventIds, filters.memberId]);

  const eventSummaries = useMemo(
    () =>
      filteredEvents.map((event) =>
        getEventSummary(
          event,
          filteredRecords.filter(
            (record) => record.event_id === event.id
          )
        )
      ),
    [filteredEvents, filteredRecords]
  );

  const memberSummaries = useMemo(() => {
    return getMemberSummary(
      filteredRecords.filter(
        (record) => record.member_id !== null
      )
    ).filter(
      (summary) =>
        filters.memberId === "all" ||
        summary.memberId === filters.memberId
    );
  }, [filteredRecords, filters.memberId]);

  const monthlySummaries = useMemo(() => {
    const monthMap = new Map<
      string,
      {
        events: number;
        total: number;
        present: number;
      }
    >();

    filteredEvents.forEach((event) => {
      const month = event.event_date.slice(0, 7);

      const eventRecords = filteredRecords.filter(
        (record) => record.event_id === event.id
      );

      const existing = monthMap.get(month) ?? {
        events: 0,
        total: 0,
        present: 0,
      };

      existing.events += 1;
      existing.total += eventRecords.length;
      existing.present += eventRecords.filter(
        (record) => record.is_present
      ).length;

      monthMap.set(month, existing);
    });

    return Array.from(monthMap.entries())
      .map(([month, data]) => ({
        month,
        ...data,
        absent: data.total - data.present,
        percentage: getAttendancePercentage(
          data.present,
          data.total
        ),
      }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [filteredEvents, filteredRecords]);

  const totalPresent = filteredRecords.filter(
    (record) => record.is_present
  ).length;

  const totalAbsent = filteredRecords.length - totalPresent;

  const attendanceRate = getAttendancePercentage(
    totalPresent,
    filteredRecords.length
  );

  function updateFilter<K extends keyof AttendanceReportFilters>(
    key: K,
    value: AttendanceReportFilters[K]
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function clearFilters() {
    setFilters({
      startDate: "",
      endDate: "",
      category: "all",
      memberId: "all",
    });
  }

  function downloadPDF() {
    onDownloadPDF({
      ...filters,
      reportType,
    });
  }

  function downloadExcel() {
    onDownloadExcel({
      ...filters,
      reportType,
    });
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A441]/10">
            <FileBarChart className="text-[#D9A441]" size={22} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">
              Attendance Reports
            </h3>
            <p className="text-xs text-gray-500">
              Filter attendance data and generate reports.
            </p>
          </div>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {[
            { value: "events", label: "Event Reports" },
            { value: "members", label: "Member Reports" },
            { value: "summary", label: "Monthly Summary" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                setReportType(item.value as AttendanceReportType)
              }
              className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                reportType === item.value
                  ? "border-[#D9A441]/50 bg-[#D9A441]/10 text-[#D9A441]"
                  : "border-white/10 bg-[#080808] text-gray-400 hover:border-white/20"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-300">
          <Filter size={16} className="text-[#D9A441]" />
          Report Filters
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-400">
              From Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                updateFilter("startDate", e.target.value)
              }
              max={filters.endDate || undefined}
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50 [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-400">
              To Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                updateFilter("endDate", e.target.value)
              }
              min={filters.startDate || undefined}
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50 [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-400">
              Event Category
            </label>
            <select
              value={filters.category}
              onChange={(e) =>
                updateFilter(
                  "category",
                  e.target.value as AttendanceReportFilters["category"]
                )
              }
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
            >
              <option value="all">All Categories</option>
              {ATTENDANCE_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-400">
              Individual Member
            </label>
            <select
              value={filters.memberId}
              onChange={(e) =>
                updateFilter("memberId", e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
            >
              <option value="all">All Members</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={clearFilters}
            className="text-left text-xs font-semibold text-gray-400 transition hover:text-[#D9A441]"
          >
            Clear all filters
          </button>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={downloadPDF}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10 px-4 py-3 text-xs font-bold text-[#D9A441] transition hover:bg-[#D9A441]/20"
            >
              <FileText size={16} />
              Download PDF
            </button>

            <button
              type="button"
              onClick={downloadExcel}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-4 py-3 text-xs font-bold text-black transition hover:bg-[#edbd5e]"
            >
              <FileSpreadsheet size={16} />
              Download Excel
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#111111] p-5">
          <p className="text-xs text-gray-500">Total Events</p>
          <p className="mt-2 text-2xl font-black text-white">
            {filteredEvents.length}
          </p>
        </div>

        <div className="rounded-xl border border-green-500/20 bg-[#111111] p-5">
          <p className="text-xs text-gray-500">Present Records</p>
          <p className="mt-2 text-2xl font-black text-green-400">
            {totalPresent}
          </p>
        </div>

        <div className="rounded-xl border border-red-500/20 bg-[#111111] p-5">
          <p className="text-xs text-gray-500">Absent Records</p>
          <p className="mt-2 text-2xl font-black text-red-400">
            {totalAbsent}
          </p>
        </div>

        <div className="rounded-xl border border-[#D9A441]/20 bg-[#111111] p-5">
          <p className="text-xs text-gray-500">Attendance Rate</p>
          <p className="mt-2 text-2xl font-black text-[#D9A441]">
            {attendanceRate}%
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
        <div className="border-b border-white/10 p-5">
          <h4 className="font-bold text-white">
            {reportType === "events"
              ? "Event Attendance Details"
              : reportType === "members"
                ? "Individual Member Attendance"
                : "Monthly Attendance Summary"}
          </h4>

          <p className="mt-1 text-xs text-gray-500">
            {reportType === "events"
              ? "Attendance breakdown for each event."
              : reportType === "members"
                ? "Attendance records for each selected member."
                : "Attendance totals grouped by month."}
          </p>
        </div>

        {reportType === "events" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#080808] text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Present</th>
                  <th className="px-5 py-4">Absent</th>
                  <th className="px-5 py-4">Rate</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {eventSummaries.map((summary) => (
                  <tr key={summary.eventId}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {summary.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {getCategoryLabel(summary.category)}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-gray-400">
                      {formatAttendanceDate(summary.eventDate)}
                    </td>
                    <td className="px-5 py-4 text-white">
                      {summary.totalMembers}
                    </td>
                    <td className="px-5 py-4 font-semibold text-green-400">
                      {summary.presentCount}
                    </td>
                    <td className="px-5 py-4 font-semibold text-red-400">
                      {summary.absentCount}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#D9A441]">
                      {summary.attendancePercentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {eventSummaries.length === 0 && (
              <p className="p-8 text-center text-sm text-gray-500">
                No attendance records found for these filters.
              </p>
            )}
          </div>
        )}

        {reportType === "members" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#080808] text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4">Member</th>
                  <th className="px-5 py-4">Events</th>
                  <th className="px-5 py-4">Present</th>
                  <th className="px-5 py-4">Absent</th>
                  <th className="px-5 py-4">Attendance</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {memberSummaries.map((summary) => (
                  <tr key={summary.memberId}>
                    <td className="px-5 py-4 font-semibold text-white">
                      {summary.memberName}
                    </td>
                    <td className="px-5 py-4 text-gray-300">
                      {summary.totalEvents}
                    </td>
                    <td className="px-5 py-4 text-green-400">
                      {summary.presentCount}
                    </td>
                    <td className="px-5 py-4 text-red-400">
                      {summary.absentCount}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#D9A441]">
                      {summary.attendancePercentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {memberSummaries.length === 0 && (
              <p className="p-8 text-center text-sm text-gray-500">
                No member attendance data found.
              </p>
            )}
          </div>
        )}

        {reportType === "summary" && (
          <div className="divide-y divide-white/5">
            {monthlySummaries.map((data) => {
              const monthLabel = new Date(
                `${data.month}-01T00:00:00`
              ).toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              });

              return (
                <div
                  key={data.month}
                  className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-white">
                      {monthLabel}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {data.events} events
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-5 text-sm">
                    <span className="text-gray-400">
                      Total:{" "}
                      <strong className="text-white">
                        {data.total}
                      </strong>
                    </span>

                    <span className="text-green-400">
                      Present: {data.present}
                    </span>

                    <span className="text-red-400">
                      Absent: {data.absent}
                    </span>

                    <span className="font-bold text-[#D9A441]">
                      {data.percentage}%
                    </span>
                  </div>
                </div>
              );
            })}

            {monthlySummaries.length === 0 && (
              <p className="p-8 text-center text-sm text-gray-500">
                No monthly attendance data found.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
