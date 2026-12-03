
"use client";

import {
  FileText,
  Pencil,
  Trash2,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  Archive,
  Clock,
} from "lucide-react";

import type {
  SavedReport,
  ReportLanguage,
} from "../lib/reportTypes";

import {
  formatReportDate,
  getStatusLabel,
} from "../lib/reportHelpers";

type Props = {
  reports: SavedReport[];
  loading: boolean;
  language: ReportLanguage;
  onEdit: (report: SavedReport) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
};

export default function SavedReports({
  reports,
  loading,
  language,
  onEdit,
  onDelete,
  onRefresh,
}: Props) {
  const getTemplateName = (type: string) => {
    const names: Record<string, string> = {
      annual: "Annual Secretary Report",
      monthly: "Monthly Activity Report",
      financial: "Financial Report",
      event: "Event / Project Report",
      membership: "Membership Report",
    };

    return names[type] || type;
  };

  const statusIcon = (status: string) => {
    if (status === "completed") return <CheckCircle2 size={14} />;
    if (status === "archived") return <Archive size={14} />;
    return <Clock size={14} />;
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            Report Library
          </p>

          <h2 className="mt-1 text-xl font-bold text-[#F5F1E8]">
            Saved Reports
          </h2>

          <p className="mt-1 text-sm text-white/40">
            ඔබ විසින් සකස් කර සුරකින ලද වාර්තා මෙහිදී නැරඹීමට සහ කළමනාකරණය කිරීමට හැකිය.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-xl border border-white/10 bg-[#111] px-4 py-2.5 text-sm text-white/65 transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={`mr-2 inline ${loading ? "animate-spin" : ""}`}
          />
          Refresh Reports
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#111] p-12 text-center">
          <RefreshCw
            className="mx-auto animate-spin text-[#D9A441]"
            size={25}
          />

          <p className="mt-3 text-sm text-white/45">
            Loading reports...
          </p>
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111]/70 p-12 text-center">
          <FileText
            className="mx-auto text-[#D9A441]/60"
            size={38}
          />

          <h3 className="mt-4 font-bold text-[#F5F1E8]">
            No Reports Yet
          </h3>

          <p className="mt-2 text-sm text-white/40">
            ඔබ පළමු වාර්තාව සකස් කර සුරැකූ පසු එය මෙහි දිස්වනු ඇත.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#111] p-5 transition hover:border-[#D9A441]/40 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
                  <FileText size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-bold text-[#F5F1E8]">
                    {report.title || getTemplateName(report.report_type)}
                  </h3>

                  <p className="mt-1 text-xs text-[#D9A441]">
                    {getTemplateName(report.report_type)}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/40">
                    <span>
                      <CalendarDays
                        className="mr-1 inline"
                        size={13}
                      />
                      {report.reporting_period || "—"}
                    </span>

                    <span>
                      {formatReportDate(report.created_at)}
                    </span>

                    <span>{report.club_name}</span>
                  </div>

                  <span
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                      report.status === "completed"
                        ? "border-green-500/20 bg-green-500/10 text-green-400"
                        : report.status === "archived"
                          ? "border-white/10 bg-white/5 text-white/50"
                          : "border-[#D9A441]/20 bg-[#D9A441]/10 text-[#D9A441]"
                    }`}
                  >
                    {statusIcon(report.status)}
                    {getStatusLabel(report.status, "en")}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(report)}
                  className="rounded-lg border border-[#D9A441]/30 bg-[#D9A441]/10 p-2.5 text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
                  title="Edit Report"
                  aria-label="Edit Report"
                >
                  <Pencil size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const confirmed = window.confirm(
                      "Are you sure you want to delete this report?"
                    );

                    if (confirmed) onDelete(report.id);
                  }}
                  className="rounded-lg border border-red-500/20 bg-red-500/5 p-2.5 text-red-400 transition hover:bg-red-500 hover:text-white"
                  title="Delete Report"
                  aria-label="Delete Report"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
