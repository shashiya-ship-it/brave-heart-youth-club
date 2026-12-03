"use client";

import { Camera, LockKeyhole, Images } from "lucide-react";
import type { GalleryAlbum } from "./GalleryTypes";

interface Props {
  album: GalleryAlbum;
  onClick: () => void;
}

export default function PublicAlbumCard({ album, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111111] text-left transition duration-300 hover:-translate-y-1 hover:border-[#D9A441]/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#151515]">
        {album.coverImage ? (
          <img
            src={album.coverImage}
            alt={album.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Images size={48} className="text-[#D9A441]/40" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {album.visibility === "members" && (
          <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-[#D9A441]/40 bg-black/80 px-3 py-2 text-xs font-semibold text-[#D9A441]">
            <LockKeyhole size={13} />
            Members Only
          </span>
        )}

        <div className="absolute bottom-4 left-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">
            {album.category}
          </span>
          <h3 className="mt-2 text-xl font-bold text-white">
            {album.title}
          </h3>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          {album.description && (
            <p className="line-clamp-2 text-sm leading-6 text-white/50">
              {album.description}
            </p>
          )}

          <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#D9A441]">
            <Camera size={15} />
            {album.photos.length} Photos
          </p>
        </div>

        <span className="shrink-0 text-sm font-bold text-[#D9A441] transition group-hover:translate-x-1">
          View Album →
        </span>
      </div>
    </button>
  );
}