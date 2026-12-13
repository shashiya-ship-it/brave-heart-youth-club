
"use client";

import { useState } from "react";
import { Printer, FileText } from "lucide-react";

import type { ReportData, ReportType } from "../lib/reportTypes";
import { formatReportDate } from "../lib/reportHelpers";

import AnnualReport from "../templates/AnnualReport";
import MonthlyActivityReport from "../templates/MonthlyActivityReport";
import FinancialReport from "../templates/FinancialReport";
import EventProjectReport from "../templates/EventProjectReport";
import MembershipReport from "../templates/MembershipReport";

type Props = {
  data: ReportData;
};

const templateNames: Record<ReportType, string> = {
  annual: "Annual Secretary Report",
  monthly: "Monthly Activity Report",
  financial: "Financial Report",
  event: "Event / Project Report",
  membership: "Membership Report",
  leadership: "Leadership Appointment & Changes Report",
};

const templateNamesSi: Record<ReportType, string> = {
  annual: "වාර්ෂික ලේකම් වාර්තාව",
  monthly: "මාසික ක්‍රියාකාරකම් වාර්තාව",
  financial: "මූල්‍ය වාර්තාව",
  event: "වැඩසටහන් / ව්‍යාපෘති වාර්තාව",
  membership: "සාමාජිකත්ව වාර්තාව",
  leadership: "නායකත්ව පත්කිරීම් හා වෙනස්වීම් වාර්තාව",
};

function Detail({
  label,
  value,
  showEmpty = false,
}: {
  label: string;
  value?: string;
  showEmpty?: boolean;
}) {
  if (!value?.trim() && !showEmpty) return null;

  return (
    <div className="min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5">
      <p className="mb-1 text-[10px] font-bold text-gray-500">
        {label}
      </p>
      <p className="break-words text-xs font-semibold leading-5 text-gray-900">
        {value?.trim() || "—"}
      </p>
    </div>
  );
}

function LeadershipReport({ data }: { data: ReportData }) {
  const si = data.language === "si";
  const v = data.values || {};

  const t = {
    meeting: si ? "රැස්වීමේ තොරතුරු" : "Meeting Information",
    changes: si ? "පත්කිරීම් හා වෙනස්වීම්" : "Appointments & Changes",
    nomination: si ? "යෝජනා හා අනුමැතිය" : "Nominations & Approval",
    confirmation: si ? "තහවුරු කිරීම" : "Confirmation",
    meetingName: si ? "රැස්වීමේ නම" : "Meeting Name",
    meetingDate: si ? "රැස්වීම පැවැත්වූ දිනය" : "Meeting Date",
    venue: si ? "රැස්වීම පැවැත්වූ ස්ථානය" : "Meeting Venue",
    meetingChair: si ? "රැස්වීමේ සභාපති" : "Meeting Chairperson",
    changeType: si ? "නායකත්ව වෙනස්වීමේ වර්ගය" : "Type of Leadership Change",
    position: si ? "තනතුර" : "Position",
    newPerson: si ? "අලුතින් පත් වූ පුද්ගලයා" : "Newly Appointed Person",
    previousPerson: si ? "පෙර එම තනතුර දැරූ පුද්ගලයා" : "Previous Position Holder",
    effectiveDate: si ? "ක්‍රියාත්මක වන දිනය" : "Effective Date",
    term: si ? "ධුර කාලය" : "Term Duration",
    nominatedBy: si ? "යෝජනා කළ පුද්ගලයා" : "Nominated By",
    secondedBy: si ? "යෝජනාව ස්ථිර කළ පුද්ගලයා" : "Seconded By",
    method: si ? "තීරණය ගත් ආකාරය" : "Decision Method",
    chairpersonName: si ? "සභාපතිගේ නම" : "Chairperson Name",
    secretaryName: si ? "ලේකම්ගේ නම" : "Secretary Name",
    confirmationDate: si ? "තහවුරු කළ දිනය" : "Confirmation Date",
    declaration: si
      ? "මෙම වාර්තාවේ සඳහන් තොරතුරු අදාළ රැස්වීමේදී ගනු ලැබූ තීරණ සහ සමාජයේ නිල වාර්තා අනුව සකස් කර ඇති බව මෙයින් තහවුරු කරමු."
      : "We confirm that the information in this report has been prepared according to the decisions made at the relevant meeting and the official records of the club.",
  };

  return (
    <div className="flex flex-1 flex-col justify-between gap-5">
      <div className="space-y-5">
        <section>
          <h2 className="mb-3 flex items-center gap-2 border-l-4 border-[#D9A441] pl-3 text-sm font-black text-[#946713]">
            <span>01.</span> {t.meeting}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Detail label={t.meetingName} value={v.meetingName} />
            <Detail
              label={t.meetingDate}
              value={formatReportDate(v.meetingDate)}
              showEmpty
            />
            <Detail label={t.venue} value={v.meetingVenue} />
            <Detail label={t.meetingChair} value={v.meetingChairperson} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 flex items-center gap-2 border-l-4 border-[#D9A441] pl-3 text-sm font-black text-[#946713]">
            <span>02.</span> {t.changes}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Detail label={t.changeType} value={v.changeType} />
            <Detail label={t.position} value={v.position} />
            <Detail label={t.newPerson} value={v.newPerson} />
            <Detail label={t.previousPerson} value={v.previousPerson} />
            <Detail
              label={t.effectiveDate}
              value={formatReportDate(v.effectiveDate)}
              showEmpty
            />
            <Detail label={t.term} value={v.termDuration} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 flex items-center gap-2 border-l-4 border-[#D9A441] pl-3 text-sm font-black text-[#946713]">
            <span>03.</span> {t.nomination}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Detail label={t.nominatedBy} value={v.nominatedBy} />
            <Detail label={t.secondedBy} value={v.secondedBy} />
            <Detail label={t.method} value={v.decisionMethod} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 flex items-center gap-2 border-l-4 border-[#D9A441] pl-3 text-sm font-black text-[#946713]">
            <span>04.</span> {t.confirmation}
          </h2>

          <p className="rounded-lg border border-[#D9A441]/20 bg-[#FFFBF0] px-4 py-3 text-xs leading-6 text-gray-700">
            {t.declaration}
          </p>

          <div className="mt-3">
            <Detail
              label={t.confirmationDate}
              value={formatReportDate(v.confirmationDate)}
              showEmpty
            />
          </div>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-12 pt-8">
        <div>
          <div className="mb-2 h-10 border-b border-gray-500" />
          <p className="text-xs font-bold text-gray-900">
            {v.chairpersonName || v.meetingChairperson || "—"}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">
            {si ? "සභාපති" : "Chairperson"}
          </p>
        </div>

        <div>
          <div className="mb-2 h-10 border-b border-gray-500" />
          <p className="text-xs font-bold text-gray-900">
            {v.secretaryName || "—"}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">
            {si ? "ලේකම්" : "Secretary"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ReportPreview({ data }: Props) {
  const si = data.language === "si";
  const [logoError, setLogoError] = useState(false);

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
      case "leadership":
        return <LeadershipReport data={data} />;
      default:
        return null;
    }
  };

  const isLeadership = data.templateId === "leadership";

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            Live Preview
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#F5F1E8]">
            {si ? "වාර්තාවේ පෙරදසුන" : "Report Preview"}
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

      <div className="overflow-x-auto rounded-2xl bg-[#080808] p-2 sm:p-5">
        <article
          id="club-report-preview"
          className={`report-paper mx-auto flex w-full max-w-[794px] flex-col bg-white text-gray-900 shadow-2xl ${
            isLeadership
              ? "min-h-[1123px] p-8 sm:p-10"
              : "min-h-[1123px] p-6 sm:p-12"
          }`}
        >
          <header className="border-b-[3px] border-[#D9A441] pb-5 text-center">
            <div className="mx-auto mb-3 flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full border-2 border-[#D9A441] bg-[#FFFBF0] p-1.5">
              {!logoError ? (
                <img
                  src="/club-logo.png"
                  alt="Brave Heart Youth Club Logo"
                  className="h-full w-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <FileText size={30} className="text-[#A77A20]" />
              )}
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A77A20]">
              {data.clubName || "Brave Heart Youth Club"}
            </p>

            <h1 className="mt-2 text-xl font-black leading-snug text-gray-900">
              {data.title ||
                (si
                  ? templateNamesSi[data.templateId]
                  : templateNames[data.templateId])}
            </h1>

            <p className="mt-1 text-xs font-semibold text-gray-500">
              {si
                ? templateNamesSi[data.templateId]
                : templateNames[data.templateId]}
            </p>
          </header>

          <div className="my-5 grid grid-cols-2 gap-x-5 gap-y-3 border-b border-gray-200 pb-4 text-[10px]">
            <p>
              <strong>{si ? "වාර්තා කාලසීමාව: " : "Reporting Period: "}</strong>
              {data.period || "—"}
            </p>

            <p>
              <strong>{si ? "සකස් කළේ: " : "Prepared By: "}</strong>
              {data.preparedBy || "—"}
            </p>

            <p>
              <strong>{si ? "සකස් කළ දිනය: " : "Prepared Date: "}</strong>
              {formatReportDate(new Date().toISOString())}
            </p>

            <p>
              <strong>{si ? "වාර්තා වර්ගය: " : "Report Type: "}</strong>
              {si
                ? templateNamesSi[data.templateId]
                : templateNames[data.templateId]}
            </p>
          </div>

          <div className={`report-template-content flex flex-1 flex-col ${
            isLeadership ? "justify-between" : ""
          }`}>
            {renderTemplate()}
          </div>

          {!isLeadership && (
            <div className="mt-12 grid grid-cols-2 gap-10">
              <div>
                <div className="mb-2 border-t border-gray-400 pt-2" />
                <p className="text-xs font-semibold">
                  {si ? "ලේකම්ගේ අත්සන" : "Secretary's Signature"}
                </p>
              </div>

              <div>
                <div className="mb-2 border-t border-gray-400 pt-2" />
                <p className="text-xs font-semibold">
                  {si ? "සභාපතිගේ අත්සන" : "President's Signature"}
                </p>
              </div>
            </div>
          )}

          <footer className="mt-auto border-t border-gray-200 pt-4 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
              TOGETHER WE ARE STRONGER
            </p>
            <p className="mt-1 text-[10px] text-gray-500">
              {data.clubName || "Brave Heart Youth Club"}
            </p>
          </footer>
        </article>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }

          html,
          body {
            width: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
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
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 10mm !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: white !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          #club-report-preview header {
            padding-bottom: 4mm !important;
          }

          #club-report-preview .report-template-content {
            font-size: 10px !important;
          }

          #club-report-preview .report-template-content p {
            line-height: 1.5 !important;
          }

          #club-report-preview footer {
            margin-top: auto !important;
          }

          #club-report-preview,
          #club-report-preview * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </section>
  );
}
