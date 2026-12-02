
"use client";

import {
  Search,
  X,
  MessageCircle,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Loader2,
  Pin,
  UserRound,
} from "lucide-react";

export type ChatMessage = {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  senderName: string;
  senderAvatar: string | null;
  sender_role?: string;
  senderRole?: string;
  is_pinned: boolean;
  pinned_at: string | null;
  pinned_by: string | null;
};

type ChatFilter = "all" | "pinned";

type MembersChatManagerProps = {
  messages: ChatMessage[];
  filteredMessages: ChatMessage[];
  chatSearch: string;
  chatFilter: ChatFilter;
  deletingId: string | null;
  pinningId: string | null;

  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onFilterChange: (filter: ChatFilter) => void;
  onTogglePin: (message: ChatMessage) => void;
  onDeleteMessage: (message: ChatMessage) => void;
};

function getRoleLabel(role?: string) {
  switch (role?.toLowerCase()) {
    case "creator":
      return "Creator";
    case "admin":
      return "Admin";
    default:
      return "Member";
  }
}

function getRoleBadgeClass(role?: string) {
  switch (role?.toLowerCase()) {
    case "creator":
      return "border-purple-500/30 bg-purple-500/10 text-purple-400";
    case "admin":
      return "border-blue-500/30 bg-blue-500/10 text-blue-400";
    default:
      return "border-white/10 bg-white/5 text-gray-400";
  }
}

export default function MembersChatManager({
  messages,
  filteredMessages,
  chatSearch,
  chatFilter,
  deletingId,
  pinningId,
  onSearchChange,
  onClearSearch,
  onFilterChange,
  onTogglePin,
  onDeleteMessage,
}: MembersChatManagerProps) {
  return (
    <section>
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-xl font-bold">
          Members Chat Management
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          View, search, pin and moderate members' chat messages.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            value={chatSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search member name or message..."
            className="w-full rounded-xl border border-white/10 bg-[#111111] py-3 pl-11 pr-11 text-sm text-white outline-none transition focus:border-[#D9A441]"
          />

          {chatSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              title="Clear Search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
              chatFilter === "all"
                ? "border-[#D9A441] bg-[#D9A441] text-black"
                : "border-white/10 text-gray-400 hover:border-[#D9A441]/50"
            }`}
          >
            <MessageCircle size={16} />
            All Messages
          </button>

          <button
            type="button"
            onClick={() => onFilterChange("pinned")}
            className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
              chatFilter === "pinned"
                ? "border-[#D9A441] bg-[#D9A441] text-black"
                : "border-white/10 text-gray-400 hover:border-[#D9A441]/50"
            }`}
          >
            <Bookmark size={16} />
            Pinned Only
          </button>
        </div>
      </div>

      {/* Message Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-400">
          Showing{" "}
          <span className="font-semibold text-[#D9A441]">
            {filteredMessages.length}
          </span>{" "}
          of {messages.length} messages
        </p>
      </div>

      {/* Messages */}
      <div className="space-y-4">
        {filteredMessages.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111111] px-6 py-20 text-center">
            <MessageCircle
              size={40}
              className="mx-auto mb-4 text-[#D9A441]"
            />

            <h3 className="text-lg font-bold">
              No Messages Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {chatSearch
                ? "Try another search term."
                : "There are no messages to display."}
            </p>
          </div>
        ) : (
          filteredMessages.map((message) => {
            const role =
              message.sender_role || message.senderRole || "member";

            return (
              <article
                key={message.id}
                className={`rounded-2xl border bg-[#111111] p-5 transition ${
                  message.is_pinned
                    ? "border-[#D9A441]/40"
                    : "border-white/10"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Avatar */}
                  <div className="shrink-0">
                    {message.senderAvatar ? (
                      <img
                        src={message.senderAvatar}
                        alt={message.senderName}
                        className="h-11 w-11 rounded-full border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#D9A441]">
                        <UserRound size={21} />
                      </div>
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-white">
                        {message.senderName || "Unknown Member"}
                      </h4>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getRoleBadgeClass(role)}`}
                      >
                        {getRoleLabel(role)}
                      </span>

                      {message.is_pinned && (
                        <span className="flex items-center gap-1 rounded-full bg-[#D9A441]/10 px-2.5 py-1 text-[10px] font-bold text-[#D9A441]">
                          <Pin size={11} />
                          PINNED
                        </span>
                      )}
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
                      {message.message}
                    </p>

                    <p className="mt-3 text-xs text-gray-500">
                      {new Date(message.created_at).toLocaleString()}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-start gap-2 sm:flex-col">
                    <button
                      type="button"
                      onClick={() => onTogglePin(message)}
                      disabled={pinningId === message.id}
                      title={message.is_pinned ? "Unpin Message" : "Pin Message"}
                      className={`rounded-lg border p-3 transition disabled:opacity-50 ${
                        message.is_pinned
                          ? "border-[#D9A441]/40 text-[#D9A441] hover:bg-[#D9A441]/10"
                          : "border-white/10 text-gray-400 hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                      }`}
                    >
                      {pinningId === message.id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : message.is_pinned ? (
                        <BookmarkCheck size={17} />
                      ) : (
                        <Bookmark size={17} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMessage(message)}
                      disabled={deletingId === message.id}
                      title="Delete Message"
                      className="rounded-lg border border-white/10 p-3 text-gray-400 transition hover:border-red-500/50 hover:text-red-400 disabled:opacity-50"
                    >
                      {deletingId === message.id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
