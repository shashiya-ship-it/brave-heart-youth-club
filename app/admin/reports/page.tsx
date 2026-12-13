
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Archive,
  AlertCircle,
} from "lucide-react";

import ReportHeader from "./components/ReportHeader";
import TemplateSelector from "./components/TemplateSelector";
import ReportEditor from "./components/ReportEditor";
import ReportPreview from "./components/ReportPreview";
import SavedReports from "./components/SavedReports";

import { useReports } from "./hooks/useReports";
import { createEmptyReport } from "./lib/reportHelpers";

import type {
  ReportData,
  ReportLanguage,
  ReportStatus,
  ReportType,
  SavedReport,
} from "./lib/reportTypes";

type ExtendedSavedReport = SavedReport & {
  template_id?: ReportType;
  template_data?: Record<string, string> | null;
};

export default function ReportsPage() {
  const {
    reports,
    loading,
    saving,
    error,
    loadReports,
    saveReport,
    deleteReport,
  } = useReports();

  const [language, setLanguage] = useState<ReportLanguage>("si");

  const [selectedTemplate, setSelectedTemplate] =
    useState<ReportType | null>(null);

  const [report, setReport] = useState<ReportData | null>(null);
  const [notice, setNotice] = useState("");

  // Back to template selection / Start new report
  const startNewReport = () => {
    setReport(null);
    setSelectedTemplate(null);
    setNotice("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Select template
  const selectTemplate = (templateId: ReportType) => {
    setSelectedTemplate(templateId);

    const newReport = createEmptyReport(templateId, language);

    setReport(newReport);
    setNotice("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Change language
  const changeLanguage = (newLanguage: ReportLanguage) => {
    setLanguage(newLanguage);

    if (report) {
      setReport({
        ...report,
        language: newLanguage,
      });
    }
  };

  // Update report
  const updateReport = (updatedReport: ReportData) => {
    setReport(updatedReport);
  };

  // Save report
  const handleSave = async (status: ReportStatus) => {
    if (!report || saving) return;

    const isSinhala = report.language === "si";

    // Validate report title
    if (!report.title.trim()) {
      setNotice(
        isSinhala
          ? "කරුණාකර වාර්තාවේ නම ඇතුළත් කරන්න."
          : "Please enter the report title."
      );
      return;
    }

    // Validate club name
    if (!report.clubName.trim()) {
      setNotice(
        isSinhala
          ? "කරුණාකර සමාජයේ නම ඇතුළත් කරන්න."
          : "Please enter the club name."
      );
      return;
    }

    const values = report.values || {};

    // Leadership Report validation
    if (report.templateId === "leadership") {
      const requiredFields = [
        "meetingName",
        "meetingDate",
        "changeType",
        "position",
        "decisionDetails",
      ];

      const missingFields = requiredFields.filter((field) => {
        return !String(values[field] || "").trim();
      });

      if (missingFields.length > 0) {
        setNotice(
          isSinhala
            ? "කරුණාකර රැස්වීමේ නම, දිනය, වෙනස්වීමේ වර්ගය, තනතුර සහ නිල තීරණය ඇතුළත් කරන්න."
            : "Please complete the meeting name, meeting date, change type, position and official decision."
        );
        return;
      }
    }

    // Convert numeric values safely
    const numberOrNull = (value?: string) => {
      if (value === undefined || value === "") return null;

      const number = Number(value);

      return Number.isFinite(number) ? number : null;
    };

    // Calculate financial balance
    const calculatedBalance =
      Number(values.income || 0) -
      Number(values.expenses || 0);

    // Database payload
    const payload = {
      title: report.title,

      report_type: report.templateId,
      template_id: report.templateId,
      template_data: values,

      club_name: report.clubName,
      reporting_period: report.period || null,
      language: report.language,
      prepared_by: report.preparedBy || null,

      highlights: values.highlights || null,

      opening_members: numberOrNull(values.openingMembers),
      new_members: numberOrNull(values.newMembers),
      closing_members: numberOrNull(values.closingMembers),

      total_income: numberOrNull(values.income),
      total_expenses: numberOrNull(values.expenses),

      net_balance: numberOrNull(
        values.balance || calculatedBalance.toString()
      ),

      achievements: values.achievements || null,
      challenges: values.challenges || null,
      goals: values.goals || null,
      acknowledgements: values.acknowledgements || null,
    };

    // Save to Supabase
    const result = await saveReport(
      report.id || null,
      payload,
      status
    );

    if (result.success) {
      setReport({
        ...report,
        id: result.id || report.id,
        status,
      });

      setNotice(
        isSinhala
          ? "වාර්තාව සාර්ථකව සුරැකුණා!"
          : "Report saved successfully!"
      );
    } else {
      setNotice(
        result.error ||
          (isSinhala
            ? "වාර්තාව සුරැකීමට නොහැකි වුණා."
            : "Could not save the report.")
      );
    }
  };

  // Edit saved report
  const editReport = (savedReport: SavedReport) => {
    const row = savedReport as ExtendedSavedReport;

    const templateId =
      row.template_id || row.report_type || "annual";

    let values = row.template_data || {};

    // Restore older annual reports
    if (
      Object.keys(values).length === 0 &&
      templateId === "annual"
    ) {
      values = {
        highlights: row.highlights || "",
        openingMembers: String(row.opening_members ?? ""),
        newMembers: String(row.new_members ?? ""),
        closingMembers: String(row.closing_members ?? ""),
        income: String(row.total_income ?? ""),
        expenses: String(row.total_expenses ?? ""),
        balance: String(row.net_balance ?? ""),
        achievements: row.achievements || "",
        challenges: row.challenges || "",
        goals: row.goals || "",
        acknowledgements: row.acknowledgements || "",
      };
    }

    // Restore selected report
    setReport({
      id: row.id,
      templateId,
      clubName: row.club_name || "Brave Heart Youth Club",
      title: row.title || "",
      period: row.reporting_period || "",
      language: row.language || "si",
      preparedBy: row.prepared_by || "",
      status: row.status || "draft",
      values,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });

    setSelectedTemplate(templateId);
    setLanguage(row.language || "si");
    setNotice("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete report
  // Confirmation is handled inside SavedReports.tsx
  const handleDelete = async (reportId: string) => {
    const success = await deleteReport(reportId);

    if (success) {
      if (report?.id === reportId) {
        startNewReport();
      }

      setNotice(
        language === "si"
          ? "වාර්තාව මකා දැමුවා."
          : "Report deleted successfully."
      );
    }
  };

  return (
    <main className="min-h-screen space-y-8 bg-[#080808] p-4 text-[#F5F1E8] sm:p-6 lg:p-8">

      {/* Header */}
      <ReportHeader
        language={language}
        onLanguageChange={changeLanguage}
        onNewReport={startNewReport}
        onRefresh={loadReports}
      />

      {/* Notice */}
      {notice && (
        <div className="flex items-center gap-3 rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10 p-4 text-sm text-[#D9A441]">
          <AlertCircle size={18} />
          <span>{notice}</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Template Selection */}
      {!report ? (
        <section className="space-y-5">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
              Report Generator
            </p>

            <h2 className="mt-2 text-2xl font-black text-[#F5F1E8]">
              Choose a Report Type
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              ඔබට අවශ්‍ය වාර්තා ආකෘතිය තෝරාගෙන සකස් කිරීම ආරම්භ කරන්න.
            </p>
          </div>

          <TemplateSelector
            selected={selectedTemplate}
            language={language}
            onSelect={selectTemplate}
          />

        </section>
      ) : (

        /* Report Workspace */
        <section className="space-y-6">

          {/* Workspace Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
                Report Workspace
              </p>

              <h2 className="mt-1 text-xl font-bold">
                {report.title || "New Report"}
              </h2>
            </div>

            {/* Back Button */}
            <button
              type="button"
              onClick={startNewReport}
              className="flex items-center gap-2 rounded-xl border border-[#D9A441]/40 bg-[#D9A441]/10 px-4 py-2.5 text-sm font-bold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
            >
              <ArrowLeft size={17} />
              Back to Report Templates
            </button>

          </div>

          {/* Editor + Preview */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* Editor */}
            <div className="min-w-0 space-y-5">

              <ReportEditor
                data={report}
                onChange={updateReport}
                onSave={() => handleSave("draft")}
                saving={saving}
              />

              {/* Report Status */}
              <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">

                <h3 className="mb-4 font-bold">
                  Report Status
                </h3>

                <div className="flex flex-wrap gap-3">

                  {/* Mark Completed */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave("completed")}
                    className="rounded-xl bg-[#D9A441] px-4 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5e] disabled:opacity-50"
                  >
                    <CheckCircle2
                      className="mr-2 inline"
                      size={16}
                    />
                    Mark Completed
                  </button>

                  {/* Archive */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave("archived")}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441] disabled:opacity-50"
                  >
                    <Archive
                      className="mr-2 inline"
                      size={16}
                    />
                    Archive
                  </button>

                </div>

                {saving && (
                  <p className="mt-3 text-xs text-[#D9A441]">
                    Saving report...
                  </p>
                )}

              </div>
            </div>

            {/* Preview */}
            <div className="min-w-0">
              <ReportPreview data={report} />
            </div>

          </div>
        </section>
      )}

      {/* Saved Reports */}
      <section className="space-y-5 border-t border-white/10 pt-8">

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            Report Library
          </p>

          <h2 className="mt-1 text-2xl font-black text-[#F5F1E8]">
            Saved Reports
          </h2>
        </div>

        <SavedReports
          reports={reports}
          loading={loading}
          language={language}
          onEdit={editReport}
          onDelete={handleDelete}
          onRefresh={loadReports}
        />

      </section>

    </main>
  );
}
