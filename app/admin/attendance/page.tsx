
"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Plus,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import { useAttendance } from "./hooks/useAttendance";

import AttendanceHeader from "./components/AttendanceHeader";
import AttendanceStats from "./components/AttendanceStats";
import AttendanceEventForm from "./components/AttendanceEventForm";
import AttendanceMemberList from "./components/AttendanceMemberList";
import AttendanceHistory from "./components/AttendanceHistory";
import AttendanceReports from "./components/AttendanceReports";

import {
  getOverallAttendanceStats,
  getCategoryLabel,
  formatAttendanceDate,
  filterAttendanceRecords,
  getAttendancePercentage,
  getMemberSummary,
} from "./lib/attendanceHelpers";

import type {
  AttendanceEvent,
  AttendanceReportFilters,
} from "./lib/attendanceTypes";

export default function AttendancePage() {
  const {
    events,
    records,
    members,
    loading,
    saving,
    error,
    loadAttendance,
    createEvent,
    saveAttendance,
    deleteEvent,
  } = useAttendance();

  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    null
  );

  const selectedEvent = useMemo(
    () =>
      events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const stats = useMemo(
    () => getOverallAttendanceStats(events, records),
    [events, records]
  );

  async function handleCreateEvent(form: Parameters<typeof createEvent>[0]) {
    const result = await createEvent(form);

    if (result.success) {
      setShowEventForm(false);

      if (result.eventId) {
        setSelectedEventId(result.eventId);
      }
    }

    return result;
  }

  async function handleDeleteEvent(eventId: string) {
    const result = await deleteEvent(eventId);

    if (result.success && selectedEventId === eventId) {
      setSelectedEventId(null);
    }

    if (!result.success) {
      window.alert(result.error || "Unable to delete attendance event.");
    }
  }

  function getFilteredData(filters: AttendanceReportFilters) {
    const filteredEvents = events.filter((event) => {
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

    const filteredRecords = filterAttendanceRecords(
      records,
      {
        startDate: filters.startDate,
        endDate: filters.endDate,
        category: filters.category,
        memberId:
          filters.memberId && filters.memberId !== "all"
            ? filters.memberId
            : undefined,
      },
      filteredEvents
    );

    return {
      filteredEvents,
      filteredRecords,
    };
  }

  async function handleDownloadPDF(filters: AttendanceReportFilters) {
    try {
      const { filteredEvents, filteredRecords } =
        getFilteredData(filters);

      const [{ pdf }, { default: AttendanceReportPDF }] =
        await Promise.all([
          import("@react-pdf/renderer"),
          import("./components/AttendanceReportPDF"),
        ]);

      const pdfDocument = (
  <AttendanceReportPDF
    events={filteredEvents}
    records={filteredRecords}
    filters={filters}
    logoUrl="/club-logo.png"
  />
);

const blob = await pdf(pdfDocument).toBlob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `brave-heart-attendance-${filters.reportType ?? "events"}-${Date.now()}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      console.error("PDF export error:", err);

      window.alert(
        err instanceof Error
          ? `PDF download failed: ${err.message}`
          : "Unable to generate PDF report."
      );
    }
  }

  async function handleDownloadExcel(filters: AttendanceReportFilters) {
    try {
      const { filteredEvents, filteredRecords } =
        getFilteredData(filters);

      const XLSX = await import("xlsx");

      const workbook = XLSX.utils.book_new();

      const reportType = filters.reportType ?? "events";

      let rows: Record<string, string | number>[] = [];
      let sheetName = "Attendance";

      if (reportType === "events") {
        sheetName = "Event Attendance";

        rows = filteredEvents.map((event) => {
          const eventRecords = filteredRecords.filter(
            (record) => record.event_id === event.id
          );

          const present = eventRecords.filter(
            (record) => record.is_present
          ).length;

          const total = eventRecords.length;

          return {
            "Event Name": event.title,
            Category: getCategoryLabel(event.category),
            Date: formatAttendanceDate(event.event_date),
            "Total Members": total,
            Present: present,
            Absent: total - present,
            "Attendance Rate": `${getAttendancePercentage(present, total)}%`,
          };
        });
      }

      if (reportType === "members") {
        sheetName = "Member Attendance";

        rows = getMemberSummary(filteredRecords).map((member) => ({
          "Member Name": member.memberName,
          "Total Events": member.totalEvents,
          Present: member.presentCount,
          Absent: member.absentCount,
          "Attendance Rate": `${member.attendancePercentage}%`,
        }));
      }

      if (reportType === "summary") {
        sheetName = "Monthly Summary";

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

          const present = eventRecords.filter(
            (record) => record.is_present
          ).length;

          const current = monthMap.get(month) ?? {
            events: 0,
            total: 0,
            present: 0,
          };

          current.events += 1;
          current.total += eventRecords.length;
          current.present += present;

          monthMap.set(month, current);
        });

        rows = Array.from(monthMap.entries())
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([month, data]) => ({
            Month: month,
            "Total Events": data.events,
            "Total Members": data.total,
            Present: data.present,
            Absent: data.total - data.present,
            "Attendance Rate": `${getAttendancePercentage(
              data.present,
              data.total
            )}%`,
          }));
      }

      if (rows.length === 0) {
        rows = [{ Message: "No attendance records found." }];
      }

      const worksheet = XLSX.utils.json_to_sheet(rows);

      worksheet["!cols"] = Object.keys(rows[0]).map((key) => ({
        wch: Math.max(
          key.length + 5,
          ...rows.map((row) => String(row[key] ?? "").length + 3)
        ),
      }));

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        sheetName
      );

      XLSX.writeFile(
        workbook,
        `brave-heart-attendance-${reportType}-${Date.now()}.xlsx`
      );
    } catch (err) {
      console.error("Excel export error:", err);

      window.alert(
        err instanceof Error
          ? `Excel download failed: ${err.message}`
          : "Unable to generate Excel report."
      );
    }
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#080808] p-4 text-[#F5F1E8] sm:p-6 lg:p-8">
      <AttendanceHeader
        onRefresh={loadAttendance}
        onNewEvent={() => setShowEventForm(true)}
        loading={loading}
      />

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-sm font-semibold text-red-400">
              Attendance Error
            </p>
            <p className="mt-1 text-sm text-red-300/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#111111]">
          <Loader2
            size={35}
            className="animate-spin text-[#D9A441]"
          />

          <p className="text-sm text-gray-400">
            Loading attendance information...
          </p>
        </div>
      ) : (
        <>
          <AttendanceStats stats={stats} />

          {showEventForm && (
            <AttendanceEventForm
              onSubmit={handleCreateEvent}
              onCancel={() => setShowEventForm(false)}
              saving={saving}
            />
          )}

          <AttendanceMemberList
            event={selectedEvent}
            records={records}
            onSave={saveAttendance}
            saving={saving}
          />

          <AttendanceHistory
            events={events}
            records={records}
            selectedEventId={selectedEventId}
            onSelect={(event: AttendanceEvent) =>
              setSelectedEventId(event.id)
            }
            onDelete={handleDeleteEvent}
          />

          <AttendanceReports
            events={events}
            records={records}
            members={members}
            onDownloadPDF={handleDownloadPDF}
            onDownloadExcel={handleDownloadExcel}
          />

          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 text-center">
            <ClipboardList
              size={24}
              className="mx-auto mb-3 text-[#D9A441]"
            />

            <p className="text-sm font-bold text-[#D9A441]">
              BRAVE HEART YOUTH CLUB
            </p>

            <p className="mt-2 text-xs tracking-wider text-gray-500">
              TOGETHER WE ARE STRONGER
            </p>
          </div>
        </>
      )}
    </div>
  );
}
