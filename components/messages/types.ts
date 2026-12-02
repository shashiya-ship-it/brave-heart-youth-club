export type MessageTab =
  | "announcements"
  | "chat"
  | "whatsapp";

export type Announcement = {
  id: string;
  title: string;
  content: string;
  audience: string;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  user_id: string;
  sender_name: string;
  sender_avatar_url: string | null;
  sender_role: string | null;
  message: string;
  created_at: string;
  is_pinned: boolean;
  pinned_at: string | null;
  pinned_by: string | null;
};

export type OnlineMember = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
};