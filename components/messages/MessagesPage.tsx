
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import type {
  Announcement,
  ChatMessage,
  MessageTab,
  OnlineMember,
} from "./types";

import MessagesHeader from "./MessagesHeader";
import MessagesTabs from "./MessagesTabs";
import EmergencyAnnouncements from "./EmergencyAnnouncements";
import WhatsAppUpdates from "./WhatsAppUpdates";
import MembersSidebar from "./MembersSidebar";
import MembersChat from "./MembersChat";

type PostType = "announcement" | "whatsapp";

export default function MessagesPage() {
  const [supabase] = useState(() => createClient());
  const router = useRouter();

  const fileRef = useRef<HTMLInputElement>(null);

  const activeTabRef = useRef<MessageTab>("announcements");

  const chatReadLoadedRef = useRef(false);
  const chatLastReadAtRef = useRef<string | null>(null);

  const presenceChannelRef = useRef<ReturnType<
    typeof supabase.channel
  > | null>(null);

  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("");
  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [activeTab, setActiveTab] =
    useState<MessageTab>("announcements");

  const [announcements, setAnnouncements] = useState<
    Announcement[]
  >([]);

  const [whatsappUpdates, setWhatsappUpdates] = useState<
    Announcement[]
  >([]);

  const [readPostKeys, setReadPostKeys] = useState<Set<string>>(
    new Set()
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [onlineMembers, setOnlineMembers] = useState<
    OnlineMember[]
  >([]);

  // Messages used for the NEW divider inside the chat.
  const [unreadMessageIds, setUnreadMessageIds] = useState<
    Set<string>
  >(new Set());

  // Actual notification count displayed on the Chat tab.
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [pinningId, setPinningId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = role === "admin" || role === "creator";

  function getPostKey(type: PostType, id: string) {
    return `${type}:${id}`;
  }

  // MARK ANNOUNCEMENTS / WHATSAPP UPDATES AS READ
  const markPostsAsRead = useCallback(
    async (type: PostType, posts: Announcement[]) => {
      if (!userId || posts.length === 0) return;

      const unreadPosts = posts.filter(
        (post) => !readPostKeys.has(getPostKey(type, post.id))
      );

      if (unreadPosts.length === 0) return;

      const rows = unreadPosts.map((post) => ({
        user_id: userId,
        post_type: type,
        post_id: post.id,
        read_at: new Date().toISOString(),
      }));

      const { error: readError } = await supabase
        .from("club_post_reads")
        .upsert(rows, {
          onConflict: "user_id,post_type,post_id",
        });

      if (readError) {
        console.error(
          "Unable to mark posts as read:",
          readError.message
        );
        setError(readError.message);
        return;
      }

      setReadPostKeys((current) => {
        const updated = new Set(current);

        unreadPosts.forEach((post) => {
          updated.add(getPostKey(type, post.id));
        });

        return updated;
      });
    },
    [supabase, userId, readPostKeys]
  );

  // MARK MEMBERS CHAT AS READ
  const markChatAsRead = useCallback(async () => {
    if (!userId) return;

    const { data, error: readError } = await supabase.rpc(
      "mark_my_chat_read"
    );

    if (readError) {
      console.error(
        "Unable to update chat read status:",
        readError.message
      );

      setError(readError.message);
      return;
    }

    chatLastReadAtRef.current =
      typeof data === "string"
        ? data
        : new Date().toISOString();

    chatReadLoadedRef.current = true;

    // Clear the notification badge.
    // Keep unreadMessageIds for the NEW divider inside the chat.
    setChatUnreadCount(0);
  }, [supabase, userId]);

  // LOAD ANNOUNCEMENTS AND WHATSAPP UPDATES
  const loadPosts = useCallback(async () => {
    if (!userId) return;

    setPostsLoading(true);

    const [
      { data: announcementData, error: announcementError },
      { data: whatsappData, error: whatsappError },
      { data: readData, error: readError },
    ] = await Promise.all([
      supabase
        .from("club_announcements")
        .select("id, title, content, audience, created_at")
        .order("created_at", { ascending: false }),

      supabase
        .from("whatsapp_updates")
        .select("id, title, content, audience, created_at")
        .order("created_at", { ascending: false }),

      supabase
        .from("club_post_reads")
        .select("post_type, post_id")
        .eq("user_id", userId),
    ]);

    const loadedAnnouncements =
      (announcementData || []) as Announcement[];

    const loadedWhatsapp =
      (whatsappData || []) as Announcement[];

    const loadedReadKeys = new Set<string>(
      (readData || []).map((item) =>
        getPostKey(item.post_type as PostType, item.post_id)
      )
    );

    if (announcementError) {
      console.error(
        "Announcements loading error:",
        announcementError.message
      );
    } else {
      setAnnouncements(loadedAnnouncements);
    }

    if (whatsappError) {
      console.error(
        "WhatsApp updates loading error:",
        whatsappError.message
      );
    } else {
      setWhatsappUpdates(loadedWhatsapp);
    }

    if (readError) {
      console.error(
        "Read status loading error:",
        readError.message
      );
    } else {
      setReadPostKeys(loadedReadKeys);
    }

    if (announcementError || whatsappError || readError) {
      setError(
        announcementError?.message ||
          whatsappError?.message ||
          readError?.message ||
          "Unable to load club updates."
      );
    }

    // If the currently open tab receives a new post,
    // automatically mark that post as read.
    if (!readError && !announcementError &&
        activeTabRef.current === "announcements") {
      const unread = loadedAnnouncements.filter(
        (post) =>
          !loadedReadKeys.has(
            getPostKey("announcement", post.id)
          )
      );

      if (unread.length > 0) {
        const rows = unread.map((post) => ({
          user_id: userId,
          post_type: "announcement",
          post_id: post.id,
          read_at: new Date().toISOString(),
        }));

        const { error: markError } = await supabase
          .from("club_post_reads")
          .upsert(rows, {
            onConflict: "user_id,post_type,post_id",
          });

        if (!markError) {
          setReadPostKeys((current) => {
            const updated = new Set(current);

            unread.forEach((post) =>
              updated.add(
                getPostKey("announcement", post.id)
              )
            );

            return updated;
          });
        }
      }
    }

    if (!readError && !whatsappError &&
        activeTabRef.current === "whatsapp") {
      const unread = loadedWhatsapp.filter(
        (post) =>
          !loadedReadKeys.has(
            getPostKey("whatsapp", post.id)
          )
      );

      if (unread.length > 0) {
        const rows = unread.map((post) => ({
          user_id: userId,
          post_type: "whatsapp",
          post_id: post.id,
          read_at: new Date().toISOString(),
        }));

        const { error: markError } = await supabase
          .from("club_post_reads")
          .upsert(rows, {
            onConflict: "user_id,post_type,post_id",
          });

        if (!markError) {
          setReadPostKeys((current) => {
            const updated = new Set(current);

            unread.forEach((post) =>
              updated.add(getPostKey("whatsapp", post.id))
            );

            return updated;
          });
        }
      }
    }

    setPostsLoading(false);
  }, [supabase, userId]);

  // LOAD CHAT MESSAGES AND CALCULATE UNREAD COUNT
  const loadMessages = useCallback(
    async (currentUserId: string) => {
      // Fetch the previous read time only once.
      if (!chatReadLoadedRef.current) {
        const { data: readRow, error: readStatusError } =
          await supabase
            .from("member_chat_reads")
            .select("last_read_at")
            .eq("user_id", currentUserId)
            .maybeSingle();

        if (readStatusError) {
          console.error(readStatusError.message);
        } else {
          chatLastReadAtRef.current =
            readRow?.last_read_at || null;

          chatReadLoadedRef.current = true;
        }
      }

      const previousReadAt = chatLastReadAtRef.current;

      const { data, error: fetchError } = await supabase
        .from("member_messages")
        .select(
          "id, user_id, sender_name, sender_avatar_url, sender_role, message, created_at, is_pinned, pinned_at, pinned_by"
        )
        .order("created_at", { ascending: true });

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      const loadedMessages = (data || []) as ChatMessage[];

      setMessages(loadedMessages);

      // When the user is inside the Chat tab,
      // incoming messages are immediately marked as read.
      if (activeTabRef.current === "chat") {
        const { data: readAt, error: readError } =
          await supabase.rpc("mark_my_chat_read");

        if (readError) {
          console.error(
            "Unable to update chat read status:",
            readError.message
          );
        } else {
          chatLastReadAtRef.current =
            typeof readAt === "string"
              ? readAt
              : new Date().toISOString();

          chatReadLoadedRef.current = true;

          setChatUnreadCount(0);
        }

        return;
      }

      // Calculate unread messages only when the Chat tab
      // is not currently open.
      const unreadIds = new Set(
        loadedMessages
          .filter((item) => {
            // Do not count messages sent by the current user.
            if (item.user_id === currentUserId) return false;

            // If there is no previous read time,
            // all other members' messages are unread.
            if (!previousReadAt) return true;

            return (
              new Date(item.created_at).getTime() >
              new Date(previousReadAt).getTime()
            );
          })
          .map((item) => item.id)
      );

      setUnreadMessageIds(unreadIds);
      setChatUnreadCount(unreadIds.size);
    },
    [supabase]
  );

  // AUTHENTICATION AND REALTIME
  useEffect(() => {
    let active = true;

    let messageChannel: ReturnType<typeof supabase.channel> | null =
      null;

    let announcementChannel: ReturnType<
      typeof supabase.channel
    > | null = null;

    let whatsappChannel: ReturnType<
      typeof supabase.channel
    > | null = null;

    let presenceChannel: ReturnType<typeof supabase.channel> | null =
      null;

    async function initialize() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, approval_status, full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError || !profile) {
        setError("Unable to verify your membership.");
        setLoading(false);
        return;
      }

      const approved = profile.approval_status === "approved";

      const adminRole =
        profile.role === "admin" || profile.role === "creator";

      if (!approved && !adminRole) {
        await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      const name = profile.full_name || "Member";
      const photo = profile.avatar_url || "";

      setUserId(user.id);
      setRole(profile.role || "member");
      setProfileName(name);
      setAvatarUrl(photo);

      // Load chat messages and unread status.
      await loadMessages(user.id);

      if (!active) return;

      // Load announcements, WhatsApp updates and read statuses.
      const [
        { data: announcementData },
        { data: whatsappData },
        { data: readData },
      ] = await Promise.all([
        supabase
          .from("club_announcements")
          .select("id, title, content, audience, created_at")
          .order("created_at", { ascending: false }),

        supabase
          .from("whatsapp_updates")
          .select("id, title, content, audience, created_at")
          .order("created_at", { ascending: false }),

        supabase
          .from("club_post_reads")
          .select("post_type, post_id")
          .eq("user_id", user.id),
      ]);

      if (!active) return;

      const loadedAnnouncements =
        (announcementData || []) as Announcement[];

      const loadedWhatsapp =
        (whatsappData || []) as Announcement[];

      const loadedReadKeys = new Set<string>(
        (readData || []).map((item) =>
          getPostKey(item.post_type as PostType, item.post_id)
        )
      );

      setAnnouncements(loadedAnnouncements);
      setWhatsappUpdates(loadedWhatsapp);
      setReadPostKeys(loadedReadKeys);
      setPostsLoading(false);

      // Announcements is the default tab.
      // Mark its posts as read when the page opens.
      const unreadAnnouncements = loadedAnnouncements.filter(
        (post) =>
          !loadedReadKeys.has(
            getPostKey("announcement", post.id)
          )
      );

      if (unreadAnnouncements.length > 0) {
        const rows = unreadAnnouncements.map((post) => ({
          user_id: user.id,
          post_type: "announcement",
          post_id: post.id,
          read_at: new Date().toISOString(),
        }));

        const { error: markError } = await supabase
          .from("club_post_reads")
          .upsert(rows, {
            onConflict: "user_id,post_type,post_id",
          });

        if (!markError) {
          setReadPostKeys((current) => {
            const updated = new Set(current);

            unreadAnnouncements.forEach((post) =>
              updated.add(
                getPostKey("announcement", post.id)
              )
            );

            return updated;
          });
        }
      }

      // MEMBERS CHAT REALTIME
      messageChannel = supabase
        .channel("members-chat-live")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "member_messages",
          },
          () => {
            if (active) {
              loadMessages(user.id);
            }
          }
        )
        .subscribe();

      // EMERGENCY ANNOUNCEMENTS REALTIME
      announcementChannel = supabase
        .channel("club-announcements-live")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "club_announcements",
          },
          () => {
            if (active) {
              loadPosts();
            }
          }
        )
        .subscribe();

      // WHATSAPP UPDATES REALTIME
      whatsappChannel = supabase
        .channel("whatsapp-updates-live")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "whatsapp_updates",
          },
          () => {
            if (active) {
              loadPosts();
            }
          }
        )
        .subscribe();

      // ONLINE MEMBERS PRESENCE
      presenceChannel = supabase.channel(
        "members-chat-presence",
        {
          config: {
            presence: {
              key: user.id,
            },
          },
        }
      );

      presenceChannelRef.current = presenceChannel;

      presenceChannel
        .on("presence", { event: "sync" }, () => {
          if (!active || !presenceChannel) return;

          const presenceState = presenceChannel.presenceState();

          const uniqueMembers = new Map<string, OnlineMember>();

          Object.values(presenceState).forEach((presences) => {
            presences.forEach((presence: any) => {
              if (!presence.user_id) return;

              uniqueMembers.set(presence.user_id, {
                user_id: presence.user_id,
                full_name: presence.full_name || "Member",
                avatar_url: presence.avatar_url || null,
              });
            });
          });

          setOnlineMembers(
            Array.from(uniqueMembers.values())
          );
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED" && active) {
            await presenceChannel?.track({
              user_id: user.id,
              full_name: name,
              avatar_url: photo || null,
              online_at: new Date().toISOString(),
            });
          }
        });

      if (active) {
        setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;

      if (messageChannel) {
        supabase.removeChannel(messageChannel);
      }

      if (announcementChannel) {
        supabase.removeChannel(announcementChannel);
      }

      if (whatsappChannel) {
        supabase.removeChannel(whatsappChannel);
      }

      if (presenceChannel) {
        supabase.removeChannel(presenceChannel);
      }

      presenceChannelRef.current = null;
    };
  }, [router, supabase, loadMessages, loadPosts]);

  // CHANGE TAB AND UPDATE READ STATUS
  async function handleTabChange(tab: MessageTab) {
    activeTabRef.current = tab;
    setActiveTab(tab);

    if (tab === "announcements") {
      await markPostsAsRead("announcement", announcements);
      return;
    }

    if (tab === "whatsapp") {
      await markPostsAsRead("whatsapp", whatsappUpdates);
      return;
    }

    if (tab === "chat") {
      await markChatAsRead();
    }
  }

  // UPLOAD PROFILE PICTURE
  async function uploadAvatar(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file || !userId) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const extension =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `${userId}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const newAvatarUrl = publicData.publicUrl;

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          avatar_url: newAvatarUrl,
        })
        .eq("id", userId);

      if (profileError) {
        await supabase.storage.from("avatars").remove([filePath]);
        throw profileError;
      }

      setAvatarUrl(newAvatarUrl);

      await presenceChannelRef.current?.track({
        user_id: userId,
        full_name: profileName,
        avatar_url: newAvatarUrl,
        online_at: new Date().toISOString(),
      });

      setOnlineMembers((current) =>
        current.map((member) =>
          member.user_id === userId
            ? { ...member, avatar_url: newAvatarUrl }
            : member
        )
      );

      setSuccess("Profile picture updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload profile picture."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  // SEND CHAT MESSAGE
  async function sendMessage(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const text = message.trim();

    if (!text || sending) return;

    setSending(true);
    setError("");
    setSuccess("");

    const { error: sendError } = await supabase
      .from("member_messages")
      .insert({
        user_id: userId,
        message: text,
      });

    if (sendError) {
      setError(sendError.message);
    } else {
      setMessage("");
      await loadMessages(userId);
    }

    setSending(false);
  }

  // PIN OR UNPIN MESSAGE
  async function togglePin(item: ChatMessage) {
    if (!isAdmin || pinningId) return;

    setPinningId(item.id);
    setError("");
    setSuccess("");

    const shouldPin = !item.is_pinned;
    const pinnedTime = shouldPin
      ? new Date().toISOString()
      : null;

    const { error: pinError } = await supabase
      .from("member_messages")
      .update({
        is_pinned: shouldPin,
        pinned_at: pinnedTime,
        pinned_by: shouldPin ? userId : null,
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
                pinned_at: pinnedTime,
                pinned_by: shouldPin ? userId : null,
              }
            : msg
        )
      );

      setSuccess(
        shouldPin
          ? "Message pinned successfully!"
          : "Message unpinned successfully!"
      );
    }

    setPinningId("");
  }

  // DELETE MESSAGE
  async function deleteMessage(id: string) {
    if (!window.confirm("Delete this message?")) return;

    setDeletingId(id);
    setError("");

    let query = supabase
      .from("member_messages")
      .delete()
      .eq("id", id);

    if (!isAdmin) {
      query = query.eq("user_id", userId);
    }

    const { error: deleteError } = await query;

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMessages((current) =>
        current.filter((item) => item.id !== id)
      );

      setUnreadMessageIds((current) => {
        const updated = new Set(current);
        updated.delete(id);
        return updated;
      });

      setChatUnreadCount((current) => {
        return Math.max(0, current - 1);
      });
    }

    setDeletingId("");
  }

  // CALCULATE UNREAD POST COUNTS
  const unreadAnnouncementCount = announcements.filter(
    (post) =>
      !readPostKeys.has(
        getPostKey("announcement", post.id)
      )
  ).length;

  const unreadWhatsappCount = whatsappUpdates.filter(
    (post) =>
      !readPostKeys.has(
        getPostKey("whatsapp", post.id)
      )
  ).length;

  // LOADING SCREEN
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Checking Membership...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-6 text-[#F5F1E8] sm:px-8 lg:h-screen lg:min-h-0 lg:overflow-hidden">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col lg:h-full lg:min-h-0">

        <MessagesHeader activeTab={activeTab} />

        <MessagesTabs
          activeTab={activeTab}
          onChange={handleTabChange}
          announcementCount={unreadAnnouncementCount}
          chatCount={chatUnreadCount}
          whatsappCount={unreadWhatsappCount}
        />

        {/* EMERGENCY ANNOUNCEMENTS */}
        {activeTab === "announcements" && (
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <EmergencyAnnouncements
              announcements={announcements}
              loading={postsLoading}
            />
          </div>
        )}

        {/* MEMBERS CHAT */}
        {activeTab === "chat" && (
          <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
            <MembersSidebar
              profileName={profileName}
              avatarUrl={avatarUrl}
              onlineMembers={onlineMembers}
              uploading={uploading}
              fileRef={fileRef}
              onUploadAvatar={uploadAvatar}
              onOpenFile={() => fileRef.current?.click()}
              userId={userId}
            />

            <MembersChat
              messages={messages}
              unreadMessageIds={unreadMessageIds}
              userId={userId}
              role={role}
              profileName={profileName}
              avatarUrl={avatarUrl}
              message={message}
              sending={sending}
              deletingId={deletingId}
              pinningId={pinningId}
              error={error}
              success={success}
              onMessageChange={setMessage}
              onSendMessage={sendMessage}
              onTogglePin={togglePin}
              onDeleteMessage={deleteMessage}
            />
          </div>
        )}

        {/* WHATSAPP UPDATES */}
        {activeTab === "whatsapp" && (
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <WhatsAppUpdates
              updates={whatsappUpdates}
              loading={postsLoading}
            />
          </div>
        )}

        <p className="mt-4 shrink-0 text-center text-xs text-gray-600">
          Respect all members. Keep conversations friendly and positive.
        </p>
      </div>
    </main>
  );
}
