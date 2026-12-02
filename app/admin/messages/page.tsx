
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

import MessagesStats from "@/components/admin/messages/MessagesStats";
import MessagesTabs, {
  type Tab,
} from "@/components/admin/messages/MessagesTabs";
import AnnouncementsManager, {
  type Post,
} from "@/components/admin/messages/AnnouncementsManager";
import MembersChatManager, {
  type ChatMessage,
} from "@/components/admin/messages/MembersChatManager";

type ChatFilter = "all" | "pinned";

export default function AdminMessagesPage() {
  const supabase = useMemo(() => createClient(), []);

  // Main tabs and filters
  const [activeTab, setActiveTab] = useState<Tab>("announcements");
  const [chatFilter, setChatFilter] = useState<ChatFilter>("all");
  const [chatSearch, setChatSearch] = useState("");

  // Data
  const [announcements, setAnnouncements] = useState<Post[]>([]);
  const [updates, setUpdates] = useState<Post[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pinningId, setPinningId] = useState<string | null>(null);

  // Post form
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [audience, setAudience] = useState<"everyone" | "members">(
    "everyone"
  );

  // Notifications
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // -------------------------------------
  // LOAD ANNOUNCEMENTS AND WHATSAPP UPDATES
  // -------------------------------------

  const loadPosts = useCallback(async () => {
    const { data: announcementData, error: announcementError } =
      await supabase
        .from("club_announcements")
        .select("*")
        .order("created_at", { ascending: false });

    if (announcementError) {
      setError(announcementError.message);
    } else {
      setAnnouncements((announcementData || []) as Post[]);
    }

    const { data: updateData, error: updateError } = await supabase
      .from("whatsapp_updates")
      .select("*")
      .order("created_at", { ascending: false });

    if (updateError) {
      setError(updateError.message);
    } else {
      setUpdates((updateData || []) as Post[]);
    }
  }, [supabase]);

  // -------------------------------------
  // LOAD MEMBERS CHAT WITH SENDER DETAILS
  // -------------------------------------

  const loadMessages = useCallback(async () => {
    const { data, error: chatError } = await supabase
      .from("member_messages")
      .select(
        "id, user_id, message, created_at, sender_name, sender_avatar_url, sender_role, is_pinned, pinned_at, pinned_by"
      )
      .order("created_at", { ascending: false });

    if (chatError) {
      setError(chatError.message);
      return;
    }

    const chatMessages = data || [];
    const userIds = [...new Set(chatMessages.map((item) => item.user_id))];

    const profileMap: Record<
      string,
      {
        full_name: string;
        avatar_url: string | null;
        role: string;
      }
    > = {};

    if (userIds.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, role")
        .in("id", userIds);

      if (profileError) {
        console.error(
          "Unable to load chat profiles:",
          profileError.message
        );
      }

      (profiles || []).forEach((profile) => {
        profileMap[profile.id] = {
          full_name: profile.full_name || "Member",
          avatar_url: profile.avatar_url || null,
          role: profile.role || "member",
        };
      });
    }

    setMessages(
      chatMessages.map((item) => ({
        ...item,
        senderName:
          item.sender_name ||
          profileMap[item.user_id]?.full_name ||
          "Member",
        senderAvatar:
          item.sender_avatar_url ||
          profileMap[item.user_id]?.avatar_url ||
          null,
        sender_role:
          item.sender_role ||
          profileMap[item.user_id]?.role ||
          "member",
        is_pinned: item.is_pinned ?? false,
        pinned_at: item.pinned_at || null,
        pinned_by: item.pinned_by || null,
      })) as ChatMessage[]
    );
  }, [supabase]);

  // -------------------------------------
  // REFRESH ALL DATA
  // -------------------------------------

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError("");

    await Promise.all([loadPosts(), loadMessages()]);

    setLoading(false);
  }, [loadPosts, loadMessages]);

  // -------------------------------------
  // INITIAL LOAD + REALTIME CHAT
  // -------------------------------------

  useEffect(() => {
    refreshAll();

    const channel = supabase
      .channel("admin-member-chat")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "member_messages",
        },
        () => {
          loadMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshAll, loadMessages, supabase]);

  // -------------------------------------
  // POST FORM FUNCTIONS
  // -------------------------------------

  function openNewForm() {
    setEditingPost(null);
    setTitle("");
    setContent("");
    setAudience("everyone");
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(post: Post) {
    setEditingPost(post);
    setTitle(post.title);
    setContent(post.content);
    setAudience(post.audience);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingPost(null);
    setTitle("");
    setContent("");
  }

  // -------------------------------------
  // SAVE ANNOUNCEMENT / WHATSAPP UPDATE
  // -------------------------------------

  async function savePost() {
    if (!title.trim() || !content.trim()) {
      setError("Please enter both title and message.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const table =
      activeTab === "announcements"
        ? "club_announcements"
        : "whatsapp_updates";

    const postData = {
      title: title.trim(),
      content: content.trim(),
      audience,
    };

    const result = editingPost
      ? await supabase
          .from(table)
          .update(postData)
          .eq("id", editingPost.id)
      : await supabase.from(table).insert(postData);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(
        editingPost
          ? "Post updated successfully."
          : "Post published successfully."
      );

      closeForm();
      await loadPosts();
    }

    setSaving(false);
  }

  // -------------------------------------
  // DELETE ANNOUNCEMENT / WHATSAPP UPDATE
  // -------------------------------------

  async function deletePost(post: Post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return;

    setDeletingId(post.id);
    setError("");
    setSuccess("");

    const table =
      activeTab === "announcements"
        ? "club_announcements"
        : "whatsapp_updates";

    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .eq("id", post.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setSuccess("Post deleted successfully.");
      await loadPosts();
    }

    setDeletingId(null);
  }

  // -------------------------------------
  // PIN / UNPIN CHAT MESSAGE
  // -------------------------------------

  async function togglePin(item: ChatMessage) {
    if (pinningId) return;

    const shouldPin = !item.is_pinned;

    setPinningId(item.id);
    setError("");
    setSuccess("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setError("Unable to verify administrator account.");
      setPinningId(null);
      return;
    }

    const currentTime = new Date().toISOString();

    const { error: pinError } = await supabase
      .from("member_messages")
      .update({
        is_pinned: shouldPin,
        pinned_at: shouldPin ? currentTime : null,
        pinned_by: shouldPin ? authData.user.id : null,
      })
      .eq("id", item.id);

    if (pinError) {
      setError(pinError.message);
    } else {
      setMessages((current) =>
        current.map((msg) =>
          msg.id === item.id
            ? {
                ...msg,
                is_pinned: shouldPin,
                pinned_at: shouldPin ? currentTime : null,
                pinned_by: shouldPin ? authData.user.id : null,
              }
            : msg
        )
      );

      setSuccess(
        shouldPin
          ? "Message pinned successfully."
          : "Message unpinned successfully."
      );
    }

    setPinningId(null);
  }

  // -------------------------------------
  // DELETE CHAT MESSAGE
  // -------------------------------------

  async function deleteMessage(message: ChatMessage) {
    if (
      !window.confirm(
        `Delete this message from ${message.senderName}?`
      )
    ) {
      return;
    }

    setDeletingId(message.id);
    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("member_messages")
      .delete()
      .eq("id", message.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMessages((current) =>
        current.filter((item) => item.id !== message.id)
      );

      setSuccess("Chat message deleted successfully.");
    }

    setDeletingId(null);
  }

  // -------------------------------------
  // DERIVED DATA
  // -------------------------------------

  const pinnedMessages = messages.filter(
    (item) => item.is_pinned
  );

  const filteredMessages = messages.filter((item) => {
    const matchesFilter =
      chatFilter === "pinned" ? item.is_pinned : true;

    const searchTerm = chatSearch.trim().toLowerCase();

    const matchesSearch =
      !searchTerm ||
      item.senderName.toLowerCase().includes(searchTerm) ||
      item.message.toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
  });

  const currentPosts =
    activeTab === "announcements" ? announcements : updates;

  // -------------------------------------
  // LOADING SCREEN
  // -------------------------------------

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Loading Messages...
      </section>
    );
  }

  // -------------------------------------
  // MAIN PAGE
  // -------------------------------------

  return (
    <section className="w-full p-6 text-[#F5F1E8] sm:p-10">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            COMMUNICATION MANAGEMENT
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            Messages Management
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage announcements, member conversations and updates.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics Component */}
      <MessagesStats
        announcementsCount={announcements.length}
        messagesCount={messages.length}
        pinnedCount={pinnedMessages.length}
        updatesCount={updates.length}
      />

      {/* Tabs Component */}
      <MessagesTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          closeForm();
          setError("");
          setSuccess("");
        }}
      />

      {/* Announcements / WhatsApp Component */}
      {activeTab !== "chat" && (
        <AnnouncementsManager
          activeTab={activeTab}
          posts={currentPosts}
          showForm={showForm}
          editingPost={editingPost}
          title={title}
          content={content}
          audience={audience}
          saving={saving}
          deletingId={deletingId}
          onTitleChange={setTitle}
          onContentChange={setContent}
          onAudienceChange={setAudience}
          onOpenNewForm={openNewForm}
          onOpenEditForm={openEditForm}
          onCloseForm={closeForm}
          onSavePost={savePost}
          onDeletePost={deletePost}
        />
      )}

      {/* Members Chat Component */}
      {activeTab === "chat" && (
        <MembersChatManager
          messages={messages}
          filteredMessages={filteredMessages}
          chatSearch={chatSearch}
          chatFilter={chatFilter}
          deletingId={deletingId}
          pinningId={pinningId}
          onSearchChange={setChatSearch}
          onClearSearch={() => setChatSearch("")}
          onFilterChange={setChatFilter}
          onTogglePin={togglePin}
          onDeleteMessage={deleteMessage}
        />
      )}
    </section>
  );
}
