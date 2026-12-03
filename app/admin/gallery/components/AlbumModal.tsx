
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Images,
  Loader2,
  Globe,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";
import type { GalleryAlbum } from "./AlbumCard";

const categories = [
  "Club Activities",
  "Community Events",
  "Sports & Recreation",
  "Social Services",
  "Youth Programmes",
  "Special Moments",
];

interface AlbumModalProps {
  open: boolean;
  album: GalleryAlbum | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    category: string;
    visibility: "public" | "members";
    is_published: boolean;
  }) => void;
}

export default function AlbumModal({
  open,
  album,
  saving,
  onClose,
  onSubmit,
}: AlbumModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [visibility, setVisibility] = useState<"public" | "members">("public");
  const [isPublished, setIsPublished] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setTitle(album?.title || "");
    setDescription(album?.description || "");
    setCategory(album?.category || categories[0]);
    setVisibility(album?.visibility || "public");
    setIsPublished(album?.is_published ?? true);
    setError("");
  }, [open, album]);

  if (!open) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter an album title.");
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      visibility,
      is_published: isPublished,
    });
  }

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#111111] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
              GALLERY MANAGEMENT
            </p>

            <h3 className="mt-2 text-xl font-bold text-white">
              {album ? "Edit Album" : "Create New Album"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-white/10 p-2 text-gray-400 transition hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Album Title *
            </label>

            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              placeholder="e.g. Annual Events 2026"
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Write a short album description..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Category
              </label>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#D9A441]/50"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Visibility
              </label>

              <select
                value={visibility}
                onChange={(event) =>
                  setVisibility(event.target.value as "public" | "members")
                }
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#D9A441]/50"
              >
                <option value="public">Public</option>
                <option value="members">Members Only</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#080808] p-4">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="h-4 w-4 accent-[#D9A441]"
            />

            <span>
              <span className="block text-sm font-semibold text-white">
                Publish Album
              </span>

              <span className="mt-1 block text-xs text-gray-500">
                Published albums can appear in the gallery based on visibility.
              </span>
            </span>
          </label>

          <div className="rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#D9A441]">
              <Images size={17} />
              Album Photos
            </div>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              {album
                ? "Save your album details, then open the album to add or manage photos."
                : "After creating the album, you can upload multiple photos into it."}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {album ? <LockKeyhole size={17} /> : <Globe size={17} />}
                  {album ? "Save Changes" : "Create Album"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
