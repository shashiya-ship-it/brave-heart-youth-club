"use client";

import { CalendarDays, MessageSquare } from "lucide-react";
import type { Announcement } from "./types";

type Props = {
  updates: Announcement[];
  loading: boolean;
};

export default function WhatsAppUpdates({
  updates,
  loading,
}: Props) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111111] p-8 text-center text-sm text-gray-400">
        Loading WhatsApp updates...
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
          <MessageSquare size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold">WhatsApp Updates</h2>
          <p className="text-xs text-gray-500">
            Latest updates shared by club management.
          </p>
        </div>
      </div>

      {updates.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111111] p-10 text-center">
          <MessageSquare
            size={35}
            className="mx-auto mb-3 text-gray-600"
          />
          <h3 className="font-bold text-gray-300">
            No Updates Yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            There are no WhatsApp updates at the moment.
          </p>
        </div>
      ) : (
        updates.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-green-500/20 bg-[#111111] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-400">
                <MessageSquare size={13} />
                Club Update
              </span>

              <span className="rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-1.5 text-[10px] font-semibold text-[#D9A441]">
                {item.audience === "members"
                  ? "Members Only"
                  : "Everyone"}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold text-white">
              {item.title}
            </h3>

            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
              {item.content}
            </p>

            <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-gray-500">
              <CalendarDays size={14} />
              {new Date(item.created_at).toLocaleString()}
            </div>
          </article>
        ))
      )}
    </section>
  );
}