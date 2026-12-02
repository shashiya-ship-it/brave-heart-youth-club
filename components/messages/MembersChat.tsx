"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  MessageCircle,
  ShieldCheck,
  Bookmark,
  Pin,
  PinOff,
  Trash2,
  Loader2,
  Send,
} from "lucide-react";

import type { ChatMessage } from "./types";

type Props = {
  messages: ChatMessage[];
  unreadMessageIds: Set<string>;
  userId: string;
  role: string;
  profileName: string;
  avatarUrl: string;
  message: string;
  sending: boolean;
  deletingId: string;
  pinningId: string;
  error: string;
  success: string;
  onMessageChange: (value: string) => void;
  onSendMessage: (event: React.FormEvent<HTMLFormElement>) => void;
  onTogglePin: (item: ChatMessage) => void;
  onDeleteMessage: (id: string) => void;
};

function getRoleLabel(role: string | null | undefined) {
  if (role === "creator") return "Creator";
  if (role === "admin") return "Admin";
  return "Member";
}

function getRoleBadgeClass(
  role: string | null | undefined,
  ownMessage: boolean
) {
  if (role === "creator") {
    return "border border-[#D9A441]/40 bg-[#D9A441]/20 text-[#D9A441]";
  }

  if (role === "admin") {
    return "border border-blue-400/30 bg-blue-400/10 text-blue-300";
  }

  return ownMessage
    ? "bg-black/10 text-black/60"
    : "border border-white/10 bg-white/5 text-gray-400";
}

export default function MembersChat({
  messages,
  unreadMessageIds,
  userId,
  role,
  profileName,
  avatarUrl,
  message,
  sending,
  deletingId,
  pinningId,
  error,
  success,
  onMessageChange,
  onSendMessage,
  onTogglePin,
  onDeleteMessage,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const isAdmin = role === "admin" || role === "creator";

  const pinnedMessages = messages.filter((item) => item.is_pinned);

  const firstUnreadIndex = messages.findIndex((item) =>
    unreadMessageIds.has(item.id)
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <section className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111111] lg:min-h-0">
      {/* CHAT HEADER */}
      <div className="flex shrink-0 items-center gap-3 border-b border-white/10 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
          <MessageCircle size={23} />
        </div>

        <div>
          <h2 className="font-bold">Club Community</h2>
          <p className="text-xs text-gray-500">
            Approved members only
          </p>
        </div>

        {isAdmin && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
            <ShieldCheck size={14} />
            Moderator
          </span>
        )}
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="mx-4 mt-3 shrink-0 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400 sm:mx-6">
          {success}
        </div>
      )}

      {/* PINNED MESSAGES */}
      {pinnedMessages.length > 0 && (
        <div className="max-h-48 shrink-0 overflow-y-auto border-b border-[#D9A441]/20 bg-[#D9A441]/5 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#D9A441]">
            <Bookmark size={17} />
            Pinned Messages ({pinnedMessages.length})
          </div>

          <div className="space-y-2">
            {pinnedMessages.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-[#D9A441]/20 bg-[#080808] p-3"
              >
                <Pin
                  size={15}
                  className="mt-1 shrink-0 text-[#D9A441]"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-[#D9A441]">
                      {item.sender_name || "Member"}
                    </p>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${getRoleBadgeClass(
                        item.sender_role,
                        false
                      )}`}
                    >
                      {getRoleLabel(item.sender_role)}
                    </span>
                  </div>

                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-200">
                    {item.message}
                  </p>

                  <p className="mt-2 text-[10px] text-gray-500">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onTogglePin(item)}
                    disabled={pinningId === item.id}
                    title="Unpin message"
                    className="shrink-0 rounded-lg p-2 text-[#D9A441] transition hover:bg-[#D9A441]/10 disabled:opacity-50"
                  >
                    {pinningId === item.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <PinOff size={16} />
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MESSAGES AREA */}
      <div className="min-h-[350px] flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:min-h-0">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageCircle
              size={45}
              className="mb-4 text-[#D9A441]"
            />

            <h3 className="font-bold">Start the Conversation</h3>

            <p className="mt-2 text-sm text-gray-500">
              Be the first to send a message to your club.
            </p>
          </div>
        ) : (
          messages.map((item, index) => {
            const ownMessage = item.user_id === userId;
            const isUnread = unreadMessageIds.has(item.id);

            const displayName = ownMessage
              ? "You"
              : item.sender_name;

            const senderRole = ownMessage
              ? role
              : item.sender_role || "member";

            return (
              <div key={item.id}>
                {index === firstUnreadIndex && (
                  <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#D9A441]/40" />
                    <span className="rounded-full border border-[#D9A441]/30 bg-[#D9A441]/10 px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-[#D9A441]">
                      NEW MESSAGES
                    </span>
                    <div className="h-px flex-1 bg-[#D9A441]/40" />
                  </div>
                )}

                <div
                  className={`flex items-end gap-2 ${
                    ownMessage ? "justify-end" : "justify-start"
                  }`}
                >
                  {!ownMessage && (
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D9A441]/30 bg-[#D9A441]/15 text-sm font-bold text-[#D9A441]">
                      {item.sender_avatar_url ? (
                        <Image
                          src={item.sender_avatar_url}
                          alt={item.sender_name || "Member"}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="40px"
                        />
                      ) : (
                        (item.sender_name || "M")
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl border p-4 sm:max-w-[75%] ${
                      ownMessage
                        ? "rounded-br-sm border-[#D9A441] bg-[#D9A441] text-black"
                        : isUnread
                          ? "rounded-bl-sm border-[#D9A441]/60 bg-[#D9A441]/10 text-white shadow-[0_0_20px_rgba(217,164,65,0.08)]"
                          : "rounded-bl-sm border-white/10 bg-[#080808] text-white"
                    }`}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-xs font-bold ${
                            ownMessage
                              ? "text-black/70"
                              : "text-[#D9A441]"
                          }`}
                        >
                          {displayName}
                        </p>

                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${getRoleBadgeClass(
                            senderRole,
                            ownMessage
                          )}`}
                        >
                          {getRoleLabel(senderRole)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.is_pinned && (
                          <Pin
                            size={13}
                            className={
                              ownMessage
                                ? "text-black/60"
                                : "text-[#D9A441]"
                            }
                          />
                        )}

                        {isUnread && (
                          <span className="rounded-full bg-[#D9A441] px-2 py-1 text-[9px] font-bold text-black">
                            NEW
                          </span>
                        )}

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => onTogglePin(item)}
                            disabled={pinningId === item.id}
                            title={
                              item.is_pinned
                                ? "Unpin message"
                                : "Pin message"
                            }
                            className={`transition ${
                              ownMessage
                                ? "text-black/60 hover:text-black"
                                : "text-[#D9A441]/70 hover:text-[#D9A441]"
                            } disabled:opacity-40`}
                          >
                            {pinningId === item.id ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : item.is_pinned ? (
                              <PinOff size={14} />
                            ) : (
                              <Pin size={14} />
                            )}
                          </button>
                        )}

                        {(ownMessage || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(item.id)}
                            disabled={deletingId === item.id}
                            className={`transition ${
                              ownMessage
                                ? "text-black/50 hover:text-black"
                                : "text-gray-500 hover:text-red-400"
                            }`}
                            title="Delete message"
                          >
                            {deletingId === item.id ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {item.message}
                    </p>

                    <p
                      className={`mt-2 text-right text-[10px] ${
                        ownMessage
                          ? "text-black/50"
                          : "text-gray-500"
                      }`}
                    >
                      {new Date(item.created_at).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>
                  </div>

                  {ownMessage && (
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D9A441]/50 bg-[#D9A441]/15 text-sm font-bold text-[#D9A441]">
                      {avatarUrl ? (
                        <Image
                          src={avatarUrl}
                          alt="Your profile"
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="40px"
                        />
                      ) : (
                        profileName.charAt(0).toUpperCase()
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        <div ref={bottomRef} />
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mx-4 mb-3 shrink-0 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400 sm:mx-6">
          {error}
        </div>
      )}

      {/* MESSAGE INPUT */}
      <form
        onSubmit={onSendMessage}
        className="flex shrink-0 items-center gap-3 border-t border-white/10 p-4 sm:p-6"
      >
        <input
          value={message}
          onChange={(event) => onMessageChange(event.target.value)}
          placeholder="Write your message..."
          maxLength={2000}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9A441]"
        />

        <button
          type="submit"
          disabled={sending || !message.trim()}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9A441] text-black transition hover:bg-[#edbd61] disabled:cursor-not-allowed disabled:opacity-40"
          title="Send Message"
        >
          {sending ? (
            <Loader2 size={19} className="animate-spin" />
          ) : (
            <Send size={19} />
          )}
        </button>
      </form>
    </section>
  );
}