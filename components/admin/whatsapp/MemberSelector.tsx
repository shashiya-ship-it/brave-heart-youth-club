
"use client";

import { Check, Users, Phone, AlertCircle } from "lucide-react";
import type { WhatsAppRecipient } from "@/lib/whatsapp/types";

type Props = {
  members: WhatsAppRecipient[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  invalidCount: number;
};

export default function MemberSelector({
  members,
  selectedIds,
  onSelectionChange,
  invalidCount,
}: Props) {
  const allSelected =
    members.length > 0 &&
    selectedIds.length === members.length;

  function toggleAll() {
    onSelectionChange(
      allSelected ? [] : members.map((member) => member.id)
    );
  }

  function toggleMember(id: string) {
    onSelectionChange(
      selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id]
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
        <div>
          <div className="flex items-center gap-2">
            <Users size={20} className="text-[#D9A441]" />
            <h3 className="font-semibold text-white">
              Select Recipients
            </h3>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            Choose verified members to receive this announcement.
          </p>
        </div>

        <span className="rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-1.5 text-xs font-semibold text-[#D9A441]">
          {selectedIds.length} / {members.length} Selected
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <p className="text-xs text-gray-400">
          {members.length} members with valid WhatsApp numbers
        </p>

        <button
          type="button"
          onClick={toggleAll}
          disabled={members.length === 0}
          className="rounded-lg border border-[#D9A441]/30 px-3 py-2 text-xs font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black disabled:opacity-40"
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>

      {members.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <Users size={32} className="mx-auto mb-3 text-gray-600" />
          <p className="text-sm font-semibold text-gray-300">
            No Eligible Members
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Approved members with valid phone numbers will appear here.
          </p>
        </div>
      ) : (
        <div className="max-h-[420px] overflow-y-auto p-3">
          {members.map((member) => {
            const checked = selectedIds.includes(member.id);

            return (
              <button
                type="button"
                key={member.id}
                onClick={() => toggleMember(member.id)}
                className={`mb-2 flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                  checked
                    ? "border-[#D9A441]/50 bg-[#D9A441]/10"
                    : "border-white/5 bg-white/[0.02] hover:border-white/20"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    checked
                      ? "border-[#D9A441] bg-[#D9A441] text-black"
                      : "border-gray-600 text-transparent"
                  }`}
                >
                  <Check size={13} />
                </span>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9A441]/10 text-sm font-bold text-[#D9A441]">
                  {member.full_name.charAt(0).toUpperCase()}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">
                    {member.full_name}
                  </span>

                  <span className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                    <Phone size={12} />
                    {member.phone_number}
                  </span>
                </span>

                <span className="text-[10px] font-semibold text-green-400">
                  VERIFIED
                </span>
              </button>
            );
          })}
        </div>
      )}

      {invalidCount > 0 && (
        <div className="flex items-start gap-2 border-t border-yellow-500/10 bg-yellow-500/5 p-4">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-yellow-400" />
          <p className="text-xs leading-5 text-yellow-400">
            {invalidCount} approved member(s) have missing or invalid phone
            numbers and cannot be selected.
          </p>
        </div>
      )}
    </section>
  );
}
