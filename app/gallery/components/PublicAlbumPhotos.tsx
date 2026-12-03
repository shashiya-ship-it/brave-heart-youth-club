"use client";

import { ArrowLeft, Camera, Images, LockKeyhole } from "lucide-react";
import type { GalleryAlbum, GalleryPhoto } from "./GalleryTypes";

interface Props {
  album: GalleryAlbum;
  onBack: () => void;
  onPhotoClick: (photo: GalleryPhoto) => void;
}

export default function PublicAlbumPhotos({
  album,
  onBack,
  onPhotoClick,
}: Props) {
  return (
    <section className="mt-12">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white/70 transition hover:border-[#D9A441] hover:text-[#D9A441]"
      >
        <ArrowLeft size={17} />
        Back to Albums
      </button>

      <div className="mb-8 overflow-hidden rounded-3xl border border-[#D9A441]/20 bg-[#111111]">
        {album.coverImage && (
          <div className="relative h-56 overflow-hidden sm:h-72">
            <img
              src={album.coverImage}
              alt={album.title}
              className="h-full w-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-black/30 to-transparent" />
          </div>
        )}

        <div className="p-7 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D9A441]">
            {album.category}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              {album.title}
            </h2>

            {album.visibility === "members" && (
              <span className="flex items-center gap-2 rounded-full border border-[#D9A441]/30 bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                <LockKeyhole size={13} />
                Members Only
              </span>
            )}
          </div>

          {album.description && (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/50">
              {album.description}
            </p>
          )}

          <p className="mt-5 flex items-center gap-2 text-sm text-[#D9A441]">
            <Camera size={16} />
            {album.photos.length} Photos
          </p>
        </div>
      </div>

      {album.photos.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {album.photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onPhotoClick(photo)}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111111] text-left transition duration-300 hover:-translate-y-1 hover:border-[#D9A441]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#151515]">
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-70" />

                <span className="absolute bottom-4 left-5 text-xs font-bold tracking-widest text-[#D9A441]">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="p-5">
                <h3 className="truncate font-semibold text-white">
                  {photo.title}
                </h3>

                {photo.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-white/40">
                    {photo.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10">
          <Images size={42} className="text-[#D9A441]/50" />
          <h3 className="mt-5 text-lg font-bold text-white">
            No Photos Yet
          </h3>
          <p className="mt-2 text-sm text-white/40">
            Photos will appear here when uploaded.
          </p>
        </div>
      )}
    </section>
  );
}