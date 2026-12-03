
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { prepareWhatsAppRecipient } from "@/lib/whatsapp/helpers";

import type {
  WhatsAppMember,
  WhatsAppRecipient,
} from "@/lib/whatsapp/types";

import MemberSelector from "./MemberSelector";
import MessageComposer from "./MessageComposer";
import MessagePreview from "./MessagePreview";

type AnnouncementHistory = {
  id: string;
  title: string;
  message: string;
  recipient_count: number;
  chats_opened: number;
  recipient_snapshot: WhatsAppMember[];
  created_at: string;
};

export default function WhatsAppDashboard() {
  const [members, setMembers] = useState<WhatsAppRecipient[]>([]);
  const [invalidCount, setInvalidCount] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [nextRecipientIndex, setNextRecipientIndex] = useState(0);
  const [currentRole, setCurrentRole] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [history, setHistory] = useState<AnnouncementHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const selectedMembers = useMemo(
    () => members.filter((member) => selectedIds.includes(member.id)),
    [members, selectedIds]
  );

  const announcementMessage = useMemo(() => {
    const parts: string[] = [];

    if (title.trim()) parts.push(`*${title.trim()}*`);
    if (message.trim()) parts.push(message.trim());

    parts.push("— BRAVE HEART YOUTH CLUB");

    return parts.join("\n\n");
  }, [title, message]);

  const completedCount = Math.min(
    nextRecipientIndex,
    selectedMembers.length
  );

  const remainingMembers = selectedMembers.slice(completedCount);

  const progressPercentage = selectedMembers.length
    ? Math.round((completedCount / selectedMembers.length) * 100)
    : 0;

  const canOpenWhatsApp =
    selectedMembers.length > 0 &&
    title.trim().length > 0 &&
    message.trim().length > 0;

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);

    const supabase = createClient();

    const { data, error: historyError } = await supabase
      .from("whatsapp_announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (historyError) {
      setError(`History loading failed: ${historyError.message}`);
    } else {
      setHistory((data || []) as AnnouncementHistory[]);
    }

    setHistoryLoading(false);
  }, []);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "/admin/login";
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      !["admin", "creator"].includes(profile.role)
    ) {
      setError("You do not have permission to access WhatsApp announcements.");
      setLoading(false);
      return;
    }

    setCurrentRole(profile.role);
    setCurrentUserId(user.id);

    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("id, full_name, phone_number, role, approval_status")
      .in("role", ["member", "admin", "creator"])
      .order("full_name", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const approvedMembers = ((data || []).filter(
      (person) =>
        person.role === "admin" ||
        person.role === "creator" ||
        (person.role === "member" &&
          person.approval_status === "approved")
    )) as WhatsAppMember[];

    const validRecipients: WhatsAppRecipient[] = [];
    let invalid = 0;

    approvedMembers.forEach((member) => {
      const recipient = prepareWhatsAppRecipient(member, "");

      if (recipient) {
        validRecipients.push(recipient);
      } else {
        invalid++;
      }
    });

    setMembers(validRecipients);
    setInvalidCount(invalid);
    setSelectedIds([]);
    setNextRecipientIndex(0);
    setCampaignId(null);
    setLoading(false);

    await loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  function updateSelection(ids: string[]) {
    if (campaignId) {
      setError("Reset the current campaign before changing recipients.");
      return;
    }

    setSelectedIds(ids);
    setNextRecipientIndex(0);
    setSuccess("");
    setError("");
  }

  function updateTitle(value: string) {
    if (campaignId) {
      setError("Reset the current campaign before editing the announcement.");
      return;
    }

    setTitle(value);
    setSuccess("");
    setError("");
  }

  function updateMessage(value: string) {
    if (campaignId) {
      setError("Reset the current campaign before editing the announcement.");
      return;
    }

    setMessage(value);
    setSuccess("");
    setError("");
  }

  async function startCampaign() {
    if (!canOpenWhatsApp || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const supabase = createClient();

    const snapshot = selectedMembers.map((member) => ({
      id: member.id,
      full_name: member.full_name,
      phone_number: member.phone_number,
      role: member.role,
      approval_status: member.approval_status,
    }));

    const { data, error: insertError } = await supabase
      .from("whatsapp_announcements")
      .insert({
        created_by: currentUserId,
        title: title.trim(),
        message: message.trim(),
        recipient_count: selectedMembers.length,
        chats_opened: 0,
        recipient_snapshot: snapshot,
      })
      .select("id")
      .single();

    if (insertError || !data) {
      setError(insertError?.message || "Could not create campaign.");
      setSaving(false);
      return;
    }

    setCampaignId(data.id);
    setNextRecipientIndex(0);
    setSuccess("Campaign created successfully. You can now open the first WhatsApp chat.");
    setSaving(false);

    await loadHistory();
  }

  async function openNextWhatsAppChat() {
    if (!campaignId || !canOpenWhatsApp || saving) return;

    const recipient = selectedMembers[nextRecipientIndex];

    if (!recipient) {
      setSuccess("All selected chats have been opened.");
      return;
    }

    const prepared = prepareWhatsAppRecipient(
      recipient,
      announcementMessage
    );

    if (!prepared) {
      setError(`Invalid WhatsApp number for ${recipient.full_name}.`);
      return;
    }

    const newWindow = window.open(
  prepared.whatsappUrl,
  "_blank"
);

if (!newWindow) {
  setError("Your browser blocked the WhatsApp window. Allow pop-ups for localhost and try again.");
  return;
}

newWindow.opener = null;

    const nextIndex = nextRecipientIndex + 1;

    setSaving(true);
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("whatsapp_announcements")
      .update({
        chats_opened: nextIndex,
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId);

    if (updateError) {
      setError(`Chat opened, but progress could not be saved: ${updateError.message}`);
      setSaving(false);
      return;
    }

    setNextRecipientIndex(nextIndex);

    if (nextIndex >= selectedMembers.length) {
      setSuccess(
        "All selected chats have been opened. Remember to press Send manually in each WhatsApp chat."
      );
    } else {
      setSuccess(
        `Chat opened for ${recipient.full_name}. Send manually in WhatsApp, then continue with the next member.`
      );
    }

    setSaving(false);
    await loadHistory();
  }

  async function resetCampaign() {
    if (!campaignId) {
      setTitle("");
      setMessage("");
      setSelectedIds([]);
      setNextRecipientIndex(0);
      setSuccess("Ready for a new announcement.");
      setError("");
      return;
    }

    const confirmed = window.confirm(
      "Start a new campaign? The current campaign will remain in Announcement History."
    );

    if (!confirmed) return;

    setCampaignId(null);
    setTitle("");
    setMessage("");
    setSelectedIds([]);
    setNextRecipientIndex(0);
    setSuccess("Campaign reset. You can prepare a new announcement.");
    setError("");
  }

  function restoreAnnouncement(item: AnnouncementHistory) {
    if (campaignId) {
      setError("Reset the current campaign before restoring an old announcement.");
      return;
    }

    setTitle(item.title);
    setMessage(item.message);

    const availableIds = new Set(members.map((member) => member.id));

    const restoredIds = (item.recipient_snapshot || [])
      .filter((person) => availableIds.has(person.id))
      .map((person) => person.id);

    setSelectedIds(restoredIds);
    setNextRecipientIndex(0);
    setShowHistory(false);
    setSuccess(
      `Announcement restored. ${restoredIds.length} recipients are currently available. Start a new campaign to use it.`
    );
    setError("");
  }

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Loading WhatsApp Announcements...
      </section>
    );
  }

  if (error && members.length === 0 && currentRole === "") {
    return (
      <section className="p-6 sm:p-10">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-400">
          <AlertCircle className="mb-3" size={22} />
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className="w-full p-6 text-[#F5F1E8] sm:p-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            WhatsApp Announcements
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Share important club announcements with verified members directly through WhatsApp.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2">
            <ShieldCheck size={14} className="text-[#D9A441]" />
            <span className="text-xs font-semibold text-[#D9A441]">
              {currentRole === "creator" ? "Creator Access" : "Admin Access"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setShowHistory((value) => !value);
              loadHistory();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#D9A441]/30 px-4 py-3 text-sm text-[#D9A441] transition hover:bg-[#D9A441]/10"
          >
            <History size={16} />
            Announcement History
          </button>

          <button
            type="button"
            onClick={loadMembers}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441]"
          >
            <RefreshCw size={16} />
            Refresh Members
          </button>
        </div>
      </div>

      {showHistory && (
        <section className="mb-8 rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Announcement History</h3>
              <p className="mt-1 text-xs text-gray-500">
                Your latest 30 saved campaigns
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>

          {historyLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-[#D9A441]">
              <Loader2 size={18} className="animate-spin" />
              Loading history...
            </div>
          ) : history.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No announcements saved yet.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-black/30 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-white">{item.title}</h4>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-gray-500">
                        {item.message}
                      </p>
                      <p className="mt-3 flex items-center gap-2 text-[11px] text-gray-600">
                        <Clock size={13} />
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex gap-4 text-center">
                      <div>
                        <p className="text-xl font-bold text-white">
                          {item.recipient_count}
                        </p>
                        <p className="text-[10px] text-gray-500">Recipients</p>
                      </div>
                      <div>
                        <p className="text-xl font-bold text-[#D9A441]">
                          {item.chats_opened}
                        </p>
                        <p className="text-[10px] text-gray-500">Chats Opened</p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => restoreAnnouncement(item)}
                    disabled={!!campaignId}
                    className="mt-4 rounded-lg border border-[#D9A441]/30 px-3 py-2 text-xs font-semibold text-[#D9A441] hover:bg-[#D9A441]/10 disabled:opacity-40"
                  >
                    Reuse Announcement
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
          <Users className="mb-4 text-[#D9A441]" size={23} />
          <p className="text-xs text-gray-500">Eligible Members</p>
          <p className="mt-2 text-3xl font-bold">{members.length}</p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-5">
          <MessageCircle className="mb-4 text-[#D9A441]" size={23} />
          <p className="text-xs text-gray-500">Selected Recipients</p>
          <p className="mt-2 text-3xl font-bold">{selectedIds.length}</p>
        </div>

        <div className="rounded-2xl border border-green-500/20 bg-[#111111] p-5">
          <CheckCircle2 className="mb-4 text-green-400" size={23} />
          <p className="text-xs text-gray-500">Chats Opened</p>
          <p className="mt-2 text-3xl font-bold">{completedCount}</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm leading-6 text-green-400">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {campaignId && (
        <div className="mb-6 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#D9A441]">
                Active Campaign
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {completedCount} opened · {remainingMembers.length} remaining
              </p>
            </div>
            <span className="rounded-full border border-[#D9A441]/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
              In Progress
            </span>
          </div>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <div className={campaignId ? "pointer-events-none opacity-60" : ""}>
            <MessageComposer
              title={title}
              message={message}
              onTitleChange={updateTitle}
              onMessageChange={updateMessage}
            />
          </div>

          <div className={campaignId ? "pointer-events-none opacity-60" : ""}>
            <MemberSelector
              members={members}
              selectedIds={selectedIds}
              onSelectionChange={updateSelection}
              invalidCount={invalidCount}
            />
          </div>
        </div>

        <div className="space-y-6">
          <MessagePreview title={title} message={message} />

          <section className="rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-5 sm:p-6">
            <h3 className="font-semibold text-white">Send Announcement</h3>

            <p className="mt-2 text-xs leading-6 text-gray-500">
              Open each selected member's WhatsApp chat one at a time.
              Review the message and manually press Send in WhatsApp.
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Campaign Progress</span>
                <span className="font-semibold text-[#D9A441]">
                  {completedCount} / {selectedMembers.length} ({progressPercentage}%)
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D9A441] transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                <p className="text-xs text-gray-500">Chats Opened</p>
                <p className="mt-2 text-2xl font-bold text-green-400">
                  {completedCount}
                </p>
              </div>

              <div className="rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-4">
                <p className="text-xs text-gray-500">Remaining</p>
                <p className="mt-2 text-2xl font-bold text-[#D9A441]">
                  {remainingMembers.length}
                </p>
              </div>
            </div>

            {!campaignId ? (
              <button
                type="button"
                onClick={startCampaign}
                disabled={!canOpenWhatsApp || saving}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-4 text-sm font-bold text-black transition hover:bg-[#E8B957] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
                {saving ? "Creating Campaign..." : "Create Campaign"}
              </button>
            ) : (
              <button
                type="button"
                onClick={openNextWhatsAppChat}
                disabled={
                  saving ||
                  !canOpenWhatsApp ||
                  completedCount >= selectedMembers.length
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-4 text-sm font-bold text-black transition hover:bg-[#E8B957] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
                {completedCount >= selectedMembers.length && selectedMembers.length > 0
                  ? "All Chats Opened"
                  : "Open Next WhatsApp Chat"}
              </button>
            )}

            {campaignId && (
              <button
                type="button"
                onClick={resetCampaign}
                disabled={saving}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-gray-400 transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
              >
                <RotateCcw size={15} />
                Reset Campaign & Start New
              </button>
            )}

            <p className="mt-4 text-center text-[10px] leading-5 text-gray-600">
              This tool does not automatically send WhatsApp messages.
              Chats Opened does not confirm that a message was sent.
            </p>
          </section>

          {campaignId && (
            <section className="rounded-2xl border border-white/10 bg-[#111111] p-5">
              <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
                <Users size={17} className="text-[#D9A441]" />
                Remaining Recipients ({remainingMembers.length})
              </h3>

              {remainingMembers.length === 0 ? (
                <p className="text-sm text-green-400">
                  All selected WhatsApp chats have been opened.
                </p>
              ) : (
                <div className="space-y-2">
                  {remainingMembers.map((member, index) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-black/20 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-200">
                          {member.full_name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {member.phone_number}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#D9A441]/10 px-2 py-1 text-[10px] text-[#D9A441]">
                        #{index + completedCount + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
