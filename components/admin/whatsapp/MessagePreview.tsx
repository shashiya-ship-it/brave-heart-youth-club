
"use client";

import {
  MessageCircle,
  Smartphone,
  Clock,
  CheckCheck,
} from "lucide-react";

type Props = {
  title: string;
  message: string;
};

export default function MessagePreview({
  title,
  message,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
      <div className="flex items-center gap-3 border-b border-white/10 p-5">
        <div className="rounded-xl bg-green-500/10 p-3">
          <Smartphone size={20} className="text-green-400" />
        </div>

        <div>
          <h3 className="font-semibold text-white">
            WhatsApp Preview
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Preview how your announcement may appear.
          </p>
        </div>
      </div>

      <div className="bg-[#0B141A] p-4 sm:p-6">
        <div className="mx-auto max-w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-[#0E1B23] shadow-xl">
          <div className="flex items-center gap-3 bg-[#182C35] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9A441]/15">
              <MessageCircle
                size={20}
                className="text-[#D9A441]"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Brave Heart Youth Club
              </p>
              <p className="text-[10px] text-gray-400">
                Announcement Preview
              </p>
            </div>
          </div>

          <div className="min-h-[220px] bg-[#0B141A] p-4">
            {title || message ? (
              <div className="ml-auto max-w-[95%] rounded-xl rounded-tr-sm bg-[#005C4B] p-3 shadow-md">
                {title && (
                  <p className="mb-2 text-sm font-bold text-white">
                    {title}
                  </p>
                )}

                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#E9EDEF]">
                  {message || "Your message will appear here..."}
                </p>

                <div className="mt-2 flex items-center justify-end gap-1">
                  <span className="text-[9px] text-gray-300">
                    11:30 AM
                  </span>
                  <CheckCheck
                    size={13}
                    className="text-sky-300"
                  />
                </div>
              </div>
            ) : (
              <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                <MessageCircle
                  size={32}
                  className="mb-3 text-gray-600"
                />
                <p className="text-xs text-gray-500">
                  Your announcement preview will appear here.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 bg-[#182C35] p-3">
            <div className="flex-1 rounded-full bg-[#263941] px-4 py-3 text-xs text-gray-500">
              Message
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9A441]">
              <MessageCircle size={18} className="text-black" />
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-[360px] items-start gap-2">
          <Clock size={13} className="mt-0.5 shrink-0 text-gray-500" />
          <p className="text-[10px] leading-5 text-gray-500">
            This is a visual preview. The actual WhatsApp message will be
            opened with your selected member's chat.
          </p>
        </div>
      </div>
    </section>
  );
}
