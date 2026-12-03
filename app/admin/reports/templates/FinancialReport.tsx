
"use client";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  ReceiptText,
} from "lucide-react";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function FinancialReport({ data }: Props) {
  const isSinhala = data.language === "si";

  const formatMoney = (value?: string) => {
    if (!value || !Number.isFinite(Number(value))) return "—";

    return `LKR ${Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const income = Number(data.values.income || 0);
  const expenses = Number(data.values.expenses || 0);
  const openingBalance = Number(data.values.openingBalance || 0);
  const closingBalance = data.values.closingBalance
    ? Number(data.values.closingBalance)
    : openingBalance + income - expenses;

  const stats = [
    {
      label: isSinhala ? "ආරම්භක ශේෂය" : "Opening Balance",
      value: formatMoney(data.values.openingBalance),
      icon: Wallet,
    },
    {
      label: isSinhala ? "මුළු ආදායම" : "Total Income",
      value: formatMoney(data.values.income),
      icon: TrendingUp,
    },
    {
      label: isSinhala ? "මුළු වියදම" : "Total Expenses",
      value: formatMoney(data.values.expenses),
      icon: TrendingDown,
    },
    {
      label: isSinhala ? "අවසාන ශේෂය" : "Closing Balance",
      value: formatMoney(
        data.values.closingBalance || String(closingBalance)
      ),
      icon: Scale,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-black/20 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/45">{item.label}</p>
                <Icon size={19} className="text-[#D9A441]" />
              </div>

              <p className="mt-3 break-words text-xl font-black text-[#F5F1E8]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-5">
        <h3 className="mb-4 flex items-center gap-2 font-bold text-[#D9A441]">
          <ReceiptText size={18} />
          {isSinhala ? "මූල්‍ය සාරාංශය" : "Financial Summary"}
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3 text-white/65">
            <span>{isSinhala ? "ආරම්භක ශේෂය" : "Opening Balance"}</span>
            <span>{formatMoney(data.values.openingBalance)}</span>
          </div>

          <div className="flex justify-between gap-3 text-green-400">
            <span>{isSinhala ? "එකතු කළ ආදායම" : "Add: Income"}</span>
            <span>+ {formatMoney(data.values.income)}</span>
          </div>

          <div className="flex justify-between gap-3 text-red-400">
            <span>{isSinhala ? "අඩු කළ වියදම්" : "Less: Expenses"}</span>
            <span>− {formatMoney(data.values.expenses)}</span>
          </div>

          <div className="border-t border-white/10 pt-3">
            <div className="flex justify-between gap-3 font-bold text-[#F5F1E8]">
              <span>{isSinhala ? "අවසාන ශේෂය" : "Closing Balance"}</span>
              <span>
                {formatMoney(
                  data.values.closingBalance || String(closingBalance)
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {[
        {
          key: "incomeDetails",
          title: "Income Details",
          titleSi: "ආදායම් විස්තර",
        },
        {
          key: "expenseDetails",
          title: "Expense Details",
          titleSi: "වියදම් විස්තර",
        },
        {
          key: "preparedBy",
          title: "Prepared / Checked By",
          titleSi: "සකස් කළේ / පරීක්ෂා කළේ",
        },
      ].map((section) => {
        const value = data.values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="rounded-xl border border-white/10 bg-black/20 p-5"
          >
            <h3 className="mb-3 font-bold text-[#D9A441]">
              {isSinhala ? section.titleSi : section.title}
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-white/65">
              {value}
            </p>
          </section>
        );
      })}
    </div>
  );
}
