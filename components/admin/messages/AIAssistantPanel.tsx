
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Plus,
  FileText,
  ClipboardList,
  Mail,
  Heart,
  Mic2,
  CalendarDays,
  Loader2,
  Bot,
  User,
  Trash2,
  ArrowUpRight,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  {
    title: "Meeting Minutes",
    description: "Prepare official meeting minutes",
    icon: ClipboardList,
    prompt:
      "Help me prepare professional meeting minutes for Brave Heart Youth Club. Ask me for the meeting date, attendees, agenda and decisions.",
  },
  {
    title: "Secretary Report",
    description: "Create a secretary's report",
    icon: FileText,
    prompt:
      "Help me write a professional annual secretary report for Brave Heart Youth Club. Ask me for the necessary details.",
  },
  {
    title: "Official Letter",
    description: "Draft a formal club letter",
    icon: Mail,
    prompt:
      "Help me draft a formal official letter on behalf of Brave Heart Youth Club. Ask me for the recipient and purpose.",
  },
  {
    title: "Thank You Letter",
    description: "Thank members and supporters",
    icon: Heart,
    prompt:
      "Write a professional and warm thank-you letter on behalf of Brave Heart Youth Club. Ask me who we are thanking and why.",
  },
  {
    title: "Speech Writer",
    description: "Prepare an event speech",
    icon: Mic2,
    prompt:
      "Help me prepare a meaningful speech for a Brave Heart Youth Club event. Ask me about the event and audience.",
  },
  {
    title: "Event Planner",
    description: "Plan club activities and events",
    icon: CalendarDays,
    prompt:
      "Help me plan a successful youth club event. Ask me about the event purpose, date, budget and expected participants.",
  },
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(
    event?: FormEvent<HTMLFormElement>,
    preset?: string
  ) {
    event?.preventDefault();

    const content = (preset ?? input).trim();

    if (!content || loading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content },
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to contact AI Assistant.");
      }

      if (typeof data.reply !== "string") {
        throw new Error("Invalid response from AI Assistant.");
      }

      setMessages([
        ...updatedMessages,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#080808] px-4 py-6 text-[#F5F1E8] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
              <Sparkles size={15} />
              BRAVE HEART TECHNOLOGY
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              AI <span className="text-[#D9A441]">Assistant</span>
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Your intelligent assistant for club management and documents.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/5 px-4 py-2 text-xs text-green-400">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              AI Assistant
            </div>

            <button
              type="button"
              onClick={clearChat}
              disabled={loading || messages.length === 0}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:border-red-400/30 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Trash2 size={15} />
              Clear Chat
            </button>
          </div>
        </div>

        {/* Welcome */}
        {messages.length === 0 && (
          <>
            <div className="relative mb-8 overflow-hidden rounded-3xl border border-[#D9A441]/20 bg-gradient-to-br from-[#17140D] via-[#111111] to-[#0D0D0D] p-6 sm:p-9">
              <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#D9A441]/10 blur-[90px]" />

              <div className="relative z-10 max-w-2xl">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10 text-[#D9A441]">
                  <Sparkles size={28} />
                </div>

                <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#D9A441]">
                  YOUR CLUB MANAGEMENT PARTNER
                </p>

                <h2 className="text-2xl font-bold leading-tight sm:text-3xl">
                  How can I help
                  <br />
                  <span className="text-[#D9A441]">Brave Heart today?</span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">
                  Create official documents, organize events, prepare reports
                  and communicate professionally. Ask in Sinhala, English or
                  Singlish.
                </p>
              </div>
            </div>

            {/* Tools */}
            <div className="mb-8">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquare size={17} className="text-[#D9A441]" />
                <h3 className="font-semibold">Choose an AI Tool</h3>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => sendMessage(undefined, item.prompt)}
                      disabled={loading}
                      className="group rounded-2xl border border-white/10 bg-[#111111] p-5 text-left transition hover:-translate-y-1 hover:border-[#D9A441]/40 hover:bg-[#17140D] disabled:opacity-50"
                    >
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black">
                        <Icon size={20} />
                      </div>

                      <h4 className="font-semibold text-[#F5F1E8]">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        {item.description}
                      </p>

                      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#D9A441]">
                        Start creating
                        <ArrowUpRight size={14} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Chat */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#101010]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                <Bot size={21} />
              </div>

              <div>
                <p className="text-sm font-semibold">Brave Heart AI</p>
                <p className="text-xs text-gray-500">
                  Sinhala · English · Singlish
                </p>
              </div>
            </div>

            <ShieldCheck size={19} className="text-[#D9A441]/70" />
          </div>

          <div className="min-h-[220px] max-h-[560px] space-y-5 overflow-y-auto p-4 sm:p-6">
            {messages.length === 0 ? (
              <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                <Sparkles size={25} className="mb-3 text-[#D9A441]/60" />
                <p className="text-sm text-gray-400">
                  Your conversation will appear here.
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Start with a tool above or type your own question.
                </p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      message.role === "user"
                        ? "bg-white/10 text-gray-300"
                        : "bg-[#D9A441]/10 text-[#D9A441]"
                    }`}
                  >
                    {message.role === "user" ? (
                      <User size={18} />
                    ) : (
                      <Sparkles size={18} />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "bg-[#D9A441]/10 text-[#F5F1E8]"
                        : "border border-white/10 bg-[#171717] text-gray-300"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                  <Sparkles size={18} />
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#171717] px-4 py-3 text-sm text-gray-400">
                  <Loader2 size={15} className="animate-spin text-[#D9A441]" />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="mx-4 mb-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400 sm:mx-6">
              {error}
            </div>
          )}

          <form
            onSubmit={(event) => sendMessage(event)}
            className="border-t border-white/10 p-4 sm:p-5"
          >
            <div className="flex items-end gap-3 rounded-2xl border border-white/10 bg-[#080808] p-2 transition focus-within:border-[#D9A441]/40">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !loading
                  ) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                rows={1}
                maxLength={4000}
                placeholder="Ask anything... / ඔබට අවශ්‍ය දේ ලියන්න..."
                className="max-h-36 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600"
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D9A441] text-black transition hover:bg-[#E9BA60] disabled:cursor-not-allowed disabled:opacity-30"
              >
                {loading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-[11px] text-gray-600">
                <Plus size={11} className="mr-1 inline" />
                Shift + Enter for a new line
              </p>
              <p className="text-[11px] text-gray-600">
                AI can make mistakes. Review important documents.
              </p>
            </div>
          </form>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-gray-600">
          <ShieldCheck size={13} />
          <span>Admin & Creator access</span>
          <span>•</span>
          <span>Powered by Groq</span>
          <span>•</span>
          <span>Brave Heart Youth Club</span>
        </div>
      </div>
    </div>
  );
}
