
"use client";

import { useState } from "react";
import { Printer, FileText } from "lucide-react";

import type { ReportData } from "../lib/reportTypes";
import { formatReportDate } from "../lib/reportHelpers";

import AnnualReport from "../templates/AnnualReport";
import MonthlyActivityReport from "../templates/MonthlyActivityReport";
import FinancialReport from "../templates/FinancialReport";
import EventProjectReport from "../templates/EventProjectReport";
import MembershipReport from "../templates/MembershipReport";

type Props = {
  data: ReportData;
};

export default function ReportPreview({ data }: Props) {
  const isSinhala = data.language === "si";
  const [logoError, setLogoError] = useState(false);

  const templateNames: Record<string, string> = {
    annual: "Annual Secretary Report",
    monthly: "Monthly Activity Report",
    financial: "Financial Report",
    event: "Event / Project Report",
    membership: "Membership Report",
  };

  const templateNamesSi: Record<string, string> = {
    annual: "වාර්ෂික ලේකම් වාර්තාව",
    monthly: "මාසික ක්‍රියාකාරකම් වාර්තාව",
    financial: "මූල්‍ය වාර්තාව",
    event: "වැඩසටහන් / ව්‍යාපෘති වාර්තාව",
    membership: "සාමාජිකත්ව වාර්තාව",
  };

  const renderTemplate = () => {
    switch (data.templateId) {
      case "annual":
        return <AnnualReport data={data} />;
      case "monthly":
        return <MonthlyActivityReport data={data} />;
      case "financial":
        return <FinancialReport data={data} />;
      case "event":
        return <EventProjectReport data={data} />;
      case "membership":
        return <MembershipReport data={data} />;
      default:
        return null;
    }
  };

  return (
    <section className="space-y-4">

      {/* Preview Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            Live Preview
          </p>

          <h2 className="mt-1 text-xl font-bold text-[#F5F1E8]">
            {isSinhala ? "වාර්තාවේ පෙරදසුන" : "Report Preview"}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl border border-[#D9A441]/40 bg-[#D9A441]/10 px-4 py-2.5 text-sm font-bold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
        >
          <Printer className="mr-2 inline" size={16} />
          Print / PDF
        </button>
      </div>

      {/* A4 Report Paper */}
      <article
        id="club-report-preview"
        className="report-paper mx-auto min-h-[700px] max-w-4xl bg-white p-6 text-gray-900 shadow-2xl sm:p-12"
      >

        {/* Club Header */}
        <div className="border-b-4 border-[#D9A441] pb-6 text-center">

          {/* Club Logo */}
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#D9A441] bg-[#FFFBF0] p-2">

            {!logoError ? (
              <img
                src="/club-logo.png"
                alt="Brave Heart Youth Club Logo"
                className="h-full w-full object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <FileText size={32} className="text-[#A77A20]" />
            )}

          </div>

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A77A20]">
            {data.clubName || "Brave Heart Youth Club"}
          </p>

          <h1 className="mt-3 text-2xl font-black uppercase tracking-wide text-gray-900 sm:text-3xl">
            {data.title ||
              (isSinhala
                ? templateNamesSi[data.templateId]
                : templateNames[data.templateId])}
          </h1>

          <p className="mt-2 text-sm font-semibold text-gray-600">
            {isSinhala
              ? templateNamesSi[data.templateId]
              : templateNames[data.templateId]}
          </p>

        </div>

        {/* Report Information */}
        <div className="my-7 grid grid-cols-1 gap-3 border-b border-gray-200 pb-6 text-sm sm:grid-cols-2">

          <div>
            <span className="font-bold text-gray-600">
              {isSinhala ? "වාර්තා කාලසීමාව: " : "Reporting Period: "}
            </span>
            <span className="text-gray-900">
              {data.period || "—"}
            </span>
          </div>

          <div>
            <span className="font-bold text-gray-600">
              {isSinhala ? "සකස් කළේ: " : "Prepared By: "}
            </span>
            <span className="text-gray-900">
              {data.preparedBy || "—"}
            </span>
          </div>

          <div>
            <span className="font-bold text-gray-600">
              {isSinhala ? "සකස් කළ දිනය: " : "Prepared Date: "}
            </span>
            <span className="text-gray-900">
              {formatReportDate(new Date().toISOString())}
            </span>
          </div>

          <div>
            <span className="font-bold text-gray-600">
              {isSinhala ? "වාර්තා වර්ගය: " : "Report Type: "}
            </span>
            <span className="text-gray-900">
              {isSinhala
                ? templateNamesSi[data.templateId]
                : templateNames[data.templateId]}
            </span>
          </div>

        </div>

        {/* All Five Template Previews */}
        <div className="report-template-content space-y-6 text-gray-900">
          {renderTemplate()}
        </div>

        {/* Signature Section */}
        <div className="mt-16 grid grid-cols-2 gap-10">

          <div>
            <div className="mb-2 border-t border-gray-400 pt-2" />
            <p className="text-xs font-semibold text-gray-700">
              {isSinhala ? "ලේකම්ගේ අත්සන" : "Secretary's Signature"}
            </p>
          </div>

          <div>
            <div className="mb-2 border-t border-gray-400 pt-2" />
            <p className="text-xs font-semibold text-gray-700">
              {isSinhala ? "සභාපතිගේ අත්සන" : "President's Signature"}
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-12 border-t border-gray-200 pt-4 text-center">

          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
            TOGETHER WE ARE STRONGER
          </p>

          <p className="mt-1 text-[10px] text-gray-500">
            {data.clubName || "Brave Heart Youth Club"}
          </p>

        </div>

      </article>

      {/* Universal Template Styling + Print */}
      <style jsx global>{`

        /* Make all five templates readable on white paper */

        #club-report-preview .report-template-content,
        #club-report-preview .report-template-content div,
        #club-report-preview .report-template-content section {
          background-color: #ffffff !important;
          border-color: #e5e7eb !important;
        }

        #club-report-preview .report-template-content * {
          color: #374151 !important;
        }

        #club-report-preview .report-template-content h1,
        #club-report-preview .report-template-content h2,
        #club-report-preview .report-template-content h3,
        #club-report-preview .report-template-content h4 {
          color: #9a6b13 !important;
        }

        #club-report-preview .report-template-content strong,
        #club-report-preview .report-template-content b {
          color: #111827 !important;
        }

        #club-report-preview .report-template-content svg {
          color: #9a6b13 !important;
        }

        /* A4 Print */
        @media print {

          @page {
            size: A4;
            margin: 15mm;
          }

          body * {
            visibility: hidden !important;
          }

          #club-report-preview,
          #club-report-preview * {
            visibility: visible !important;
          }

          #club-report-preview {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            min-height: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
          }

          #club-report-preview section,
          #club-report-preview .report-template-content > div {
            break-inside: avoid;
          }

          #club-report-preview {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

        }

      `}</style>

    </section>
  );
}
