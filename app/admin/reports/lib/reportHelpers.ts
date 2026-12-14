
import type { ReportData, ReportLanguage } from "./reportTypes";
import { reportTemplates } from "./reportTemplates";

export function createEmptyReport(
  templateId: ReportData["templateId"],
  language: ReportLanguage = "si"
): ReportData {
  const template = reportTemplates.find(
    (item) => item.id === templateId
  );

  const initialValues: Record<string, string> = {};

  template?.fields.forEach((field) => {
    initialValues[field.name] = "";
  });

  return {
    templateId,
    clubName: "Brave Heart Youth Club",
    title: "",
    period: "",
    language,
    preparedBy: "",
    status: "draft",
    values: initialValues,
  };
}

export function formatReportDate(date?: string) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatCurrency(value?: string | number) {
  if (value === undefined || value === null || value === "") {
    return "—";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return `LKR ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getReportTitle(
  title: string,
  language: ReportLanguage
) {
  if (title.trim()) return title;

  return language === "si"
    ? "වාර්තාව"
    : "Club Report";
}

export function calculateBalance(
  income: string,
  expenses: string
) {
  const totalIncome = Number(income || 0);
  const totalExpenses = Number(expenses || 0);

  if (
    !Number.isFinite(totalIncome) ||
    !Number.isFinite(totalExpenses)
  ) {
    return "";
  }

  return String(totalIncome - totalExpenses);
}

export function getFieldLabel(
  label: string,
  labelSi: string,
  language: ReportLanguage
) {
  return language === "si" ? labelSi : label;
}

export function getStatusLabel(
  status: ReportData["status"],
  language: ReportLanguage
) {
  if (language === "si") {
    if (status === "completed") return "සම්පූර්ණයි";
    if (status === "archived") return "සංරක්ෂිතයි";
    return "කෙටුම්පත";
  }

  if (status === "completed") return "Completed";
  if (status === "archived") return "Archived";

  return "Draft";
}

export function getReportPeriod(
  startDate: string,
  endDate: string
) {
  if (!startDate || !endDate) return "";

  return `${formatReportDate(startDate)} – ${formatReportDate(endDate)}`;
}
