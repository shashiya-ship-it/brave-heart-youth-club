
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Upload,
  Trash2,
  Images,
  Loader2,
  ImagePlus,
  AlertCircle,
} from "lucide-react";
import type { GalleryAlbum } from "./AlbumCard";

export interface AlbumPhoto {
  id: string;
  title: string;
  description: string | null;
  category: string;
  image_path: string;
  visibility: "public" | "members";
  is_published: boolean;
  created_at: string;
  imageUrl: string;
}

interface AlbumPhotosProps {
  album: GalleryAlbum;
  photos: AlbumPhoto[];
  loading: boolean;
  uploading: boolean;
  deletingId: string | null;
  onBack: () => void;
  onUpload: (files: File[]) => void;
  onDelete: (photo: AlbumPhoto) => void;
}

export default function AlbumPhotos({
  album,
  photos,
  loading,
  uploading,
  deletingId,
  onBack,
  onUpload,
  onDelete,
}: AlbumPhotosProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [error, setError] = useState("");

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError("");

    const files = Array.from(event.target.files || []);
    const validFiles: File[] = [];

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError(`${file.name}: Only JPG, PNG and WEBP are allowed.`);
        continue;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError(`${file.name}: Maximum file size is 50MB.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles(validFiles);
  }

  function handleUpload() {
    if (selectedFiles.length === 0) {
      setError("Please select at least one photo.");
      return;
    }

    onUpload(selectedFiles);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-4 flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
          >
            <ArrowLeft size={17} />
            Back to Albums
          </button>

          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            GALLERY ALBUM
          </p>

          <h2 className="mt-2 text-2xl font-bold text-white">
            {album.title}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {album.description || "Manage photos in this album."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61]"
        >
          <ImagePlus size={18} />
          Add Photos
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white">Album Photos</h3>
            <p className="mt-1 text-sm text-gray-500">
              {photos.length} photo(s) in this album
            </p>
          </div>

          <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
            <Images size={22} />
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        {selectedFiles.length > 0 && (
          <div className="mt-5 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-white">
                  {selectedFiles.length} photo(s) selected
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  JPG, PNG, WEBP • Maximum 50MB per image
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFiles([]);
                    setError("");
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={uploading}
                  className="rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-300"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex items-center gap-2 rounded-lg bg-[#D9A441] px-4 py-2 text-xs font-bold text-black disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Upload size={14} />
                  )}
                  {uploading ? "Uploading..." : "Upload Selected"}
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between rounded-lg bg-[#080808] px-3 py-2 text-xs text-gray-400"
                >
                  <span className="truncate">{file.name}</span>
                  <span className="ml-3 shrink-0">
                    {(file.size / (1024 * 1024)).toFixed(1)} MB
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="flex flex-col items-center py-16 text-gray-500">
              <Loader2 size={30} className="animate-spin text-[#D9A441]" />
              <p className="mt-3 text-sm">Loading album photos...</p>
            </div>
          ) : photos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-16 text-center">
              <ImagePlus
                size={38}
                className="mx-auto text-[#D9A441]"
              />
              <h4 className="mt-4 font-bold text-white">
                No Photos in This Album
              </h4>
              <p className="mt-2 text-sm text-gray-500">
                Upload your first photo to this album.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#080808]"
                >
                  <div className="relative aspect-[4/3] bg-[#151515]">
                    {photo.imageUrl ? (
                      <Image
                        src={photo.imageUrl}
                        alt={photo.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-600">
                        <Images size={34} />
                      </div>
                    )}

                    {!photo.is_published && (
                      <span className="absolute left-3 top-3 rounded-lg bg-red-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                        Hidden
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {photo.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(photo.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDelete(photo)}
                      disabled={deletingId === photo.id}
                      className="shrink-0 rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingId === photo.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
