
"use client";

import { MessageCircle, Type, FileText, Trash2 } from "lucide-react";
import { WHATSAPP_MESSAGE_LIMIT } from "@/lib/whatsapp/constants";

type Props = {
  title: string;
  message: string;
  onTitleChange: (value: string) => void;
  onMessageChange: (value: string) => void;
};

export default function MessageComposer({
  title,
  message,
  onTitleChange,
  onMessageChange,
}: Props) {
  const remaining = WHATSAPP_MESSAGE_LIMIT - message.length;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-[#D9A441]/10 p-3">
          <MessageCircle size={21} className="text-[#D9A441]" />
        </div>

        <div>
          <h3 className="font-semibold text-white">
            Compose Announcement
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Write an important message for your club members.
          </p>
        </div>
      </div>

      <div className="mb-5">
        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-300">
          <Type size={14} className="text-[#D9A441]" />
          ANNOUNCEMENT TITLE
        </label>

        <input
          type="text"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="e.g. Important Club Meeting"
          maxLength={100}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/60"
        />

        <p className="mt-2 text-right text-[10px] text-gray-600">
          {title.length}/100
        </p>
      </div>

      <div>
        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-300">
          <FileText size={14} className="text-[#D9A441]" />
          MESSAGE CONTENT
        </label>

        <textarea
          value={message}
          onChange={(event) => onMessageChange(event.target.value)}
          placeholder="Type your announcement here..."
          rows={8}
          maxLength={WHATSAPP_MESSAGE_LIMIT}
          className="w-full resize-y rounded-xl border border-white/10 bg-black/40 px-4 py-4 text-sm leading-7 text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/60"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[10px] text-gray-500">
            Keep your announcement clear and easy to understand.
          </p>

          <p
            className={`shrink-0 text-xs font-semibold ${
              remaining < 200
                ? "text-yellow-400"
                : "text-gray-500"
            }`}
          >
            {message.length}/{WHATSAPP_MESSAGE_LIMIT}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onTitleChange("");
          onMessageChange("");
        }}
        disabled={!title && !message}
        className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs font-semibold text-gray-400 transition hover:border-red-500/40 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Trash2 size={14} />
        Clear Message
      </button>
    </section>
  );
}
