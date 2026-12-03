
"use client";

import Image from "next/image";
import {
  Images,
  LockKeyhole,
  Globe,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";

export interface GalleryAlbum {
  id: string;
  title: string;
  description: string | null;
  category: string;
  visibility: "public" | "members";
  is_published: boolean;
  created_at: string;
  photoCount: number;
  coverImage: string;
}

interface AlbumCardProps {
  album: GalleryAlbum;
  onOpen: (album: GalleryAlbum) => void;
  onEdit: (album: GalleryAlbum) => void;
  onDelete: (album: GalleryAlbum) => void;
  onTogglePublished: (album: GalleryAlbum) => void;
}

export default function AlbumCard({
  album,
  onOpen,
  onEdit,
  onDelete,
  onTogglePublished,
}: AlbumCardProps) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-white/10 bg-[#080808] transition hover:border-[#D9A441]/50">
      <button
        type="button"
        onClick={() => onOpen(album)}
        className="block w-full text-left"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#151515]">
          {album.coverImage ? (
            <Image
              src={album.coverImage}
              alt={album.title}
              fill
              unoptimized
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#D9A441]">
              <Images size={42} />
            </div>
          )}

          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/10 bg-black/70 px-2.5 py-1 text-xs text-white backdrop-blur">
              {album.visibility === "public" ? (
                <span className="flex items-center gap-1">
                  <Globe size={12} /> Public
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <LockKeyhole size={12} /> Members Only
                </span>
              )}
            </span>

            {!album.is_published && (
              <span className="rounded-lg bg-red-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                Hidden
              </span>
            )}
          </div>

          <div className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            {album.photoCount} Photos
          </div>
        </div>
      </button>

      <div className="p-4">
        <p className="text-xs font-semibold tracking-wide text-[#D9A441]">
          {album.category}
        </p>

        <h3 className="mt-2 truncate font-bold text-white">
          {album.title}
        </h3>

        {album.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-gray-500">
            {album.description}
          </p>
        )}

        <p className="mt-3 text-xs text-gray-600">
          {new Date(album.created_at).toLocaleDateString()}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => onEdit(album)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-xs text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
          >
            <Pencil size={14} />
            Edit
          </button>

          <button
            type="button"
            onClick={() => onTogglePublished(album)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-xs text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
          >
            {album.is_published ? (
              <>
                <EyeOff size={14} />
                Hide
              </>
            ) : (
              <>
                <Eye size={14} />
                Publish
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(album)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/20 px-2 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
