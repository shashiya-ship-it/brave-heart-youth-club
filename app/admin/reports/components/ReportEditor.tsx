
"use client";

import {
  FileText,
  CalendarDays,
  UserRound,
  Building2,
  Save,
} from "lucide-react";

import { reportTemplates } from "../lib/reportTemplates";
import type { ReportData } from "../lib/reportTypes";

import MembershipApplication from "./templates/MembershipApplication/MembershipApplication";
import type { MembershipData } from "./templates/MembershipApplication/MembershipApplication";

type Props = {
  data: ReportData;
  onChange: (data: ReportData) => void;
  onSave: () => void;
  saving?: boolean;
};

function normalizeDate(value: string | undefined): string {
  if (!value) return "";

  const trimmed = value.trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const usDate = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (usDate) {
    const [, month, day, year] = usDate;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return "";
}

export default function ReportEditor({
  data,
  onChange,
  onSave,
  saving = false,
}: Props) {
  const template = reportTemplates.find(
    (item) => item.id === data.templateId
  );

  if (!template) return null;

  const isSinhala = data.language === "si";

  const fieldClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#0b0b0b] px-4 py-3 text-sm text-[#F5F1E8] outline-none transition focus:border-[#D9A441] placeholder:text-white/25";

  const updateValue = (name: string, value: string) => {
    onChange({
      ...data,
      values: {
        ...data.values,
        [name]: value,
      },
    });
  };

  const updateDetails = (
    key: "clubName" | "title" | "period" | "preparedBy",
    value: string
  ) => {
    onChange({
      ...data,
      [key]: value,
    });
  };

  // Membership Application data mapping
  const membershipData: MembershipData = {
    fullName: data.values.fullName || "",
    address: data.values.address || "",
    nic: data.values.nic || "",
    dateOfBirth: normalizeDate(data.values.dateOfBirth),
    phone: data.values.phone || "",
    occupation: data.values.occupation || "",
    applicationDate: normalizeDate(data.values.applicationDate),
  };

  const updateMembershipData = (updated: MembershipData) => {
    onChange({
      ...data,
      values: {
        ...data.values,
        ...updated,
      },
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave();
  };

  // Membership Application Editor
  if (data.templateId === "membership_application") {
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <MembershipApplication
          data={membershipData}
          onChange={updateMembershipData}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd60] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="mr-2 inline" size={17} />

            {saving
              ? "සුරකිමින්..."
              : "අයදුම්පත්‍රය සුරකින්න"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-[#D9A441]/20 bg-[#111] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
            <FileText size={22} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">
              {isSinhala ? "වාර්තා තොරතුරු" : "Report Information"}
            </p>

            <h2 className="mt-1 text-lg font-bold text-[#F5F1E8]">
              {isSinhala ? template.titleSi : template.title}
            </h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-white/60">
            <Building2 className="mr-1 inline" size={15} />
            {isSinhala ? "සමාජයේ නම" : "Club Name"}

            <input
              className={fieldClass}
              value={data.clubName}
              onChange={(event) =>
                updateDetails("clubName", event.target.value)
              }
              placeholder="Brave Heart Youth Club"
            />
          </label>

          <label className="text-sm text-white/60">
            <FileText className="mr-1 inline" size={15} />
            {isSinhala ? "වාර්තාවේ මාතෘකාව" : "Report Title"}

            <input
              className={fieldClass}
              value={data.title}
              onChange={(event) =>
                updateDetails("title", event.target.value)
              }
              placeholder={isSinhala ? template.titleSi : template.title}
            />
          </label>

          <label className="text-sm text-white/60">
            <CalendarDays className="mr-1 inline" size={15} />
            {isSinhala ? "වාර්තා කාලසීමාව" : "Reporting Period"}

            <input
              className={fieldClass}
              value={data.period}
              onChange={(event) =>
                updateDetails("period", event.target.value)
              }
              placeholder="01/01/2026 – 31/12/2026"
            />
          </label>

          <label className="text-sm text-white/60">
            <UserRound className="mr-1 inline" size={15} />
            {isSinhala ? "සකස් කළේ" : "Prepared By"}

            <input
              className={fieldClass}
              value={data.preparedBy}
              onChange={(event) =>
                updateDetails("preparedBy", event.target.value)
              }
              placeholder={isSinhala ? "නම ඇතුළත් කරන්න" : "Enter name"}
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">
            {isSinhala ? "වාර්තාවේ අන්තර්ගතය" : "Report Content"}
          </p>

          <h2 className="mt-1 text-lg font-bold text-[#F5F1E8]">
            {isSinhala
              ? "අවශ්‍ය තොරතුරු පුරවන්න"
              : "Complete the Required Fields"}
          </h2>

          <p className="mt-1 text-xs text-white/40">
            {isSinhala
              ? "අදාළ තොරතුරු පමණක් ඇතුළත් කරන්න. හිස් fields වාර්තාවේ අත්හැරිය හැක."
              : "Enter only relevant information. Empty fields can be omitted from the report."}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {template.fields.map((field) => {
            const label = isSinhala ? field.labelSi : field.label;

            const placeholder = isSinhala
              ? field.placeholderSi || ""
              : field.placeholder || "";

            const currentValue = data.values[field.name] || "";

            const inputValue =
              field.type === "date"
                ? normalizeDate(currentValue)
                : currentValue;

            return (
              <label
                key={field.name}
                className={`block text-sm text-white/65 ${
                  field.type === "textarea" ? "sm:col-span-2" : ""
                }`}
              >
                <span>
                  {label}

                  {field.required && (
                    <span className="ml-1 text-red-400">*</span>
                  )}
                </span>

                {field.type === "textarea" ? (
                  <textarea
                    rows={field.rows || 4}
                    className={`${fieldClass} resize-y leading-7`}
                    value={inputValue}
                    onChange={(event) =>
                      updateValue(field.name, event.target.value)
                    }
                    placeholder={placeholder}
                    required={field.required}
                  />
                ) : (
                  <input
                    type={field.type}
                    min={field.type === "number" ? "0" : undefined}
                    step={field.type === "number" ? "0.01" : undefined}
                    className={fieldClass}
                    value={inputValue}
                    onChange={(event) =>
                      updateValue(field.name, event.target.value)
                    }
                    placeholder={placeholder}
                    required={field.required}
                  />
                )}
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd60] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="mr-2 inline" size={17} />

          {saving
            ? isSinhala
              ? "සුරකිමින්..."
              : "Saving..."
            : isSinhala
              ? "කෙටුම්පත සුරකින්න"
              : "Save Draft"}
        </button>
      </div>
    </form>
  );
}
