
"use client";

import {
  Plus,
  Trash2,
  Pencil,
  X,
  Send,
  Loader2,
  Globe,
  Users,
  MessageSquare,
} from "lucide-react";

export type Post = {
  id: string;
  title: string;
  content: string;
  audience: "everyone" | "members";
  created_at: string;
};

type AnnouncementsManagerProps = {
  activeTab: "announcements" | "whatsapp";
  posts: Post[];

  showForm: boolean;
  editingPost: Post | null;

  title: string;
  content: string;
  audience: "everyone" | "members";

  saving: boolean;
  deletingId: string | null;

  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onAudienceChange: (value: "everyone" | "members") => void;

  onOpenNewForm: () => void;
  onOpenEditForm: (post: Post) => void;
  onCloseForm: () => void;
  onSavePost: () => void;
  onDeletePost: (post: Post) => void;
};

export default function AnnouncementsManager({
  activeTab,
  posts,
  showForm,
  editingPost,
  title,
  content,
  audience,
  saving,
  deletingId,
  onTitleChange,
  onContentChange,
  onAudienceChange,
  onOpenNewForm,
  onOpenEditForm,
  onCloseForm,
  onSavePost,
  onDeletePost,
}: AnnouncementsManagerProps) {
  const isAnnouncement = activeTab === "announcements";

  return (
    <>
      {/* Section Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">
            {isAnnouncement
              ? "Emergency Announcements"
              : "WhatsApp Updates"}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {isAnnouncement
              ? "Publish important news and emergency notices."
              : "Share important updates from your WhatsApp community."}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewForm}
          className="flex items-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61]"
        >
          <Plus size={17} />
          Create Post
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-[#D9A441]/30 bg-[#111111] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold">
              {editingPost ? "Edit Post" : "Create New Post"}
            </h3>

            <button
              type="button"
              onClick={onCloseForm}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Post Title
              </label>

              <input
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="Enter post title"
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Message
              </label>

              <textarea
                value={content}
                onChange={(e) => onContentChange(e.target.value)}
                rows={5}
                placeholder="Write your message..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Audience
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onAudienceChange("everyone")}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm transition ${
                    audience === "everyone"
                      ? "border-[#D9A441] bg-[#D9A441]/10 text-[#D9A441]"
                      : "border-white/10 text-gray-400"
                  }`}
                >
                  <Globe size={17} />
                  Everyone
                </button>

                <button
                  type="button"
                  onClick={() => onAudienceChange("members")}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm transition ${
                    audience === "members"
                      ? "border-[#D9A441] bg-[#D9A441]/10 text-[#D9A441]"
                      : "border-white/10 text-gray-400"
                  }`}
                >
                  <Users size={17} />
                  Members Only
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onSavePost}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}

                {editingPost ? "Save Changes" : "Publish Post"}
              </button>

              <button
                type="button"
                onClick={onCloseForm}
                className="rounded-xl border border-white/10 px-6 py-3 text-sm text-gray-400 transition hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Posts */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111111] px-6 py-20 text-center">
            <MessageSquare
              size={40}
              className="mx-auto mb-4 text-[#D9A441]"
            />

            <h3 className="text-lg font-bold">No Posts Yet</h3>

            <p className="mt-2 text-sm text-gray-500">
              Create your first post to share an update.
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-white/10 bg-[#111111] p-6 transition hover:border-[#D9A441]/30"
            >
              <div className="flex flex-col justify-between gap-5 md:flex-row">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#D9A441]/10 px-3 py-1 text-xs font-semibold text-[#D9A441]">
                      {post.audience === "everyone"
                        ? "Everyone"
                        : "Members Only"}
                    </span>

                    <span className="text-xs text-gray-500">
                      {new Date(post.created_at).toLocaleString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">
                    {post.title}
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-400">
                    {post.content}
                  </p>
                </div>

                <div className="flex shrink-0 items-start gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEditForm(post)}
                    className="rounded-lg border border-white/10 p-3 text-gray-400 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                    title="Edit Post"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePost(post)}
                    disabled={deletingId === post.id}
                    className="rounded-lg border border-white/10 p-3 text-gray-400 transition hover:border-red-500/50 hover:text-red-400 disabled:opacity-50"
                    title="Delete Post"
                  >
                    {deletingId === post.id ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
