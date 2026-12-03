
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Images,
  Plus,
  Search,
  Upload,
  ImagePlus,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  LockKeyhole,
  Globe,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  "Club Activities",
  "Community Events",
  "Sports & Recreation",
  "Social Services",
  "Youth Programmes",
  "Special Moments",
];

type Visibility = "public" | "members";

interface GalleryPhoto {
  id: string;
  title: string;
  description: string | null;
  category: string;
  image_path: string;
  visibility: Visibility;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  imageUrl: string;
}

const supabase = createClient();

export default function AdminGalleryPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [visibilityFilter, setVisibilityFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [isPublished, setIsPublished] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("gallery_items")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      const items = await Promise.all(
        (data || []).map(async (photo) => {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from("gallery")
              .createSignedUrl(photo.image_path, 3600);

          if (signedError) {
            console.error("Image URL error:", signedError.message);
          }

          return {
            ...photo,
            imageUrl: signedData?.signedUrl || "",
          } as GalleryPhoto;
        })
      );

      setPhotos(items);
    } catch (err: unknown) {
      console.error("GALLERY LOAD ERROR:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "message" in err
          ? String(err.message)
          : JSON.stringify(err);

      setError(message || "Unable to load gallery photos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const searchMatch =
        photo.title.toLowerCase().includes(search.toLowerCase()) ||
        (photo.description || "").toLowerCase().includes(search.toLowerCase());

      const categoryMatch =
        category === "All Categories" || photo.category === category;

      const visibilityMatch =
        visibilityFilter === "All" ||
        (visibilityFilter === "Public" && photo.visibility === "public") ||
        (visibilityFilter === "Members Only" &&
          photo.visibility === "members");

      return searchMatch && categoryMatch && visibilityMatch;
    });
  }, [photos, search, category, visibilityFilter]);

  const publicCount = photos.filter(
    (photo) => photo.visibility === "public"
  ).length;

  const membersCount = photos.filter(
    (photo) => photo.visibility === "members"
  ).length;

  function resetForm() {
    setTitle("");
    setDescription("");
    setSelectedCategory(categories[0]);
    setVisibility("public");
    setIsPublished(true);
    setSelectedFiles([]);
    setEditingPhoto(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openUploadModal() {
    resetForm();
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(photo: GalleryPhoto) {
    resetForm();
    setEditingPhoto(photo);
    setTitle(photo.title);
    setDescription(photo.description || "");
    setSelectedCategory(photo.category);
    setVisibility(photo.visibility);
    setIsPublished(photo.is_published);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    resetForm();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError("");

    const files = Array.from(event.target.files || []);
    const validFiles: File[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError(`${file.name} is not a valid image.`);
        continue;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError(`${file.name} exceeds the 50MB limit.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles(validFiles);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a photo title.");
      return;
    }

    if (!editingPhoto && selectedFiles.length === 0) {
      setError("Please select at least one photo.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      if (editingPhoto) {
        let imagePath = editingPhoto.image_path;
        let newUploadedPath: string | null = null;

        if (selectedFiles.length > 0) {
          const file = selectedFiles[0];
          const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
          const path = `${user.id}/${Date.now()}-${safeName}`;

          const { error: uploadError } = await supabase.storage
            .from("gallery")
            .upload(path, file, {
              cacheControl: "3600",
              contentType: file.type,
              upsert: false,
            });

          if (uploadError) throw uploadError;

          imagePath = path;
          newUploadedPath = path;
        }

        const { error: updateError } = await supabase
          .from("gallery_items")
          .update({
            title: title.trim(),
            description: description.trim() || null,
            category: selectedCategory,
            visibility,
            is_published: isPublished,
            image_path: imagePath,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingPhoto.id);

        if (updateError) {
          if (newUploadedPath) {
            await supabase.storage.from("gallery").remove([newUploadedPath]);
          }
          throw updateError;
        }

        if (newUploadedPath) {
          await supabase.storage
            .from("gallery")
            .remove([editingPhoto.image_path]);
        }

        setSuccess("Gallery photo updated successfully.");
      } else {
        const uploadedPaths: string[] = [];

        try {
          for (let index = 0; index < selectedFiles.length; index++) {
            const file = selectedFiles[index];
            const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
            const path = `${user.id}/${Date.now()}-${index}-${safeName}`;

            const { error: uploadError } = await supabase.storage
              .from("gallery")
              .upload(path, file, {
                cacheControl: "3600",
                contentType: file.type,
                upsert: false,
              });

            if (uploadError) throw uploadError;

            uploadedPaths.push(path);
          }

          const rows = uploadedPaths.map((path, index) => ({
            title:
              selectedFiles.length > 1
                ? `${title.trim()} (${index + 1})`
                : title.trim(),
            description: description.trim() || null,
            category: selectedCategory,
            image_path: path,
            visibility,
            is_published: isPublished,
            created_by: user.id,
          }));

          const { error: insertError } = await supabase
            .from("gallery_items")
            .insert(rows);

          if (insertError) throw insertError;
        } catch (uploadError) {
          if (uploadedPaths.length > 0) {
            await supabase.storage.from("gallery").remove(uploadedPaths);
          }
          throw uploadError;
        }

        setSuccess(`${selectedFiles.length} photo(s) uploaded successfully.`);
      }

      setModalOpen(false);
      resetForm();
      await loadPhotos();
    } catch (err: unknown) {
  console.error("GALLERY SAVE ERROR:", err);

  let message = "Unknown error";

  if (err instanceof Error) {
    message = err.message;
  } else if (typeof err === "string") {
    message = err;
  } else if (err && typeof err === "object") {
    const errorObject = err as Record<string, unknown>;

    message = String(
      errorObject.message ||
      errorObject.error_description ||
      errorObject.error ||
      errorObject.details ||
      JSON.stringify(errorObject)
    );
  }

  setError(`Upload failed: ${message}`);
} finally {
      setSaving(false);
    }
  }

  async function togglePublished(photo: GalleryPhoto) {
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("gallery_items")
      .update({
        is_published: !photo.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", photo.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(
      photo.is_published
        ? "Photo hidden successfully."
        : "Photo published successfully."
    );

    await loadPhotos();
  }

  async function handleDelete(photo: GalleryPhoto) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${photo.title}"?`
    );

    if (!confirmed) return;

    setDeletingId(photo.id);
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("gallery_items")
        .delete()
        .eq("id", photo.id);

      if (deleteError) throw deleteError;

      const { error: storageError } = await supabase.storage
        .from("gallery")
        .remove([photo.image_path]);

      if (storageError) {
        console.error("Storage delete error:", storageError.message);
      }

      setSuccess("Photo deleted successfully.");
      await loadPhotos();
    } catch (err: unknown) {
      console.error("GALLERY DELETE ERROR:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "message" in err
          ? String(err.message)
          : "Unable to delete photo.";

      setError(message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="p-6 sm:p-10">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-[#D9A441]">
            CONTENT MANAGEMENT
          </p>
          <h2 className="mt-3 text-3xl font-bold">Gallery Management</h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage your youth club photos and memories.
          </p>
        </div>

        <button
          type="button"
          onClick={openUploadModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 font-bold text-black transition hover:bg-[#edbd61]"
        >
          <Plus size={19} />
          Upload Photos
        </button>
      </div>

      {/* ALERTS */}
      {error && !modalOpen && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="mt-9 grid gap-5 sm:grid-cols-3">
        {[
          { label: "Total Photos", value: photos.length, icon: Images },
          { label: "Public Photos", value: publicCount, icon: Globe },
          { label: "Members Only", value: membersCount, icon: LockKeyhole },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#111111] p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">{stat.label}</p>
                <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
                  <Icon size={20} />
                </div>
              </div>
              <p className="mt-5 text-3xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* GALLERY */}
      <section className="mt-9 overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
        <div className="border-b border-white/10 p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold">Gallery Photos</h3>
              <p className="mt-1 text-sm text-gray-500">
                Organize and manage your club gallery.
              </p>
            </div>

            <button
              type="button"
              onClick={loadPhotos}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search photos..."
                className="w-full rounded-xl border border-white/10 bg-[#080808] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#D9A441]/50"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#D9A441]/50"
            >
              <option value="All Categories">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#D9A441]/50"
            >
              <option value="All">All Visibility</option>
              <option value="Public">Public</option>
              <option value="Members Only">Members Only</option>
            </select>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 size={32} className="animate-spin text-[#D9A441]" />
              <p className="mt-4 text-sm">Loading gallery photos...</p>
            </div>
          ) : filteredPhotos.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D9A441]/20 bg-[#D9A441]/5 text-[#D9A441]">
                <ImagePlus size={36} />
              </div>

              <h3 className="mt-6 text-xl font-bold">
                {photos.length === 0
                  ? "No Gallery Photos Yet"
                  : "No Matching Photos"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {photos.length === 0
                  ? "Start building your club memories by uploading your first gallery photos."
                  : "Try changing your search or filters to find photos."}
              </p>

              {photos.length === 0 && (
                <button
                  type="button"
                  onClick={openUploadModal}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61]"
                >
                  <Upload size={17} />
                  Upload Your First Photo
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mb-5">
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-white">
                    {filteredPhotos.length}
                  </span>{" "}
                  photo(s)
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808] transition hover:border-[#D9A441]/40"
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
                          <ImageIcon size={36} />
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                        <span className="rounded-lg border border-white/10 bg-black/70 px-2.5 py-1 text-xs text-white backdrop-blur">
                          {photo.visibility === "public"
                            ? "Public"
                            : "Members Only"}
                        </span>

                        {!photo.is_published && (
                          <span className="rounded-lg bg-red-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                            Hidden
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-xs font-semibold tracking-wide text-[#D9A441]">
                        {photo.category}
                      </p>

                      <h4 className="mt-2 truncate font-bold text-white">
                        {photo.title}
                      </h4>

                      {photo.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-5 text-gray-500">
                          {photo.description}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-gray-600">
                        {new Date(photo.created_at).toLocaleDateString()}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={() => openEditModal(photo)}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-xs text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => togglePublished(photo)}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-xs text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                        >
                          {photo.is_published ? (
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
                          onClick={() => handleDelete(photo)}
                          disabled={deletingId === photo.id}
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/20 px-2 py-2 text-xs text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                        >
                          {deletingId === photo.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* UPLOAD / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#111111] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
                  GALLERY MANAGEMENT
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  {editingPhoto ? "Edit Gallery Photo" : "Upload Gallery Photos"}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-white/10 p-2 text-gray-400 transition hover:text-white"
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
                  Photo Title *
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Enter photo title"
                  className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Write a short description..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]/50"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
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
                    onChange={(e) =>
                      setVisibility(e.target.value as Visibility)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-gray-300 outline-none focus:border-[#D9A441]/50"
                  >
                    <option value="public">Public</option>
                    <option value="members">Members Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  {editingPhoto ? "Replace Photo (Optional)" : "Select Photos *"}
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D9A441]/30 bg-[#D9A441]/5 px-5 py-8 text-center transition hover:border-[#D9A441]/70">
                  <Upload size={28} className="text-[#D9A441]" />
                  <span className="mt-3 text-sm font-semibold text-white">
                    {selectedFiles.length > 0
                      ? `${selectedFiles.length} photo(s) selected`
                      : "Click to select image files"}
                  </span>
                  <span className="mt-1 text-xs text-gray-500">
                    JPG, PNG, WEBP • Maximum 50MB per image
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple={!editingPhoto}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between rounded-lg bg-[#080808] px-3 py-2 text-xs text-gray-400"
                      >
                        <span className="truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFiles((current) =>
                              current.filter((_, i) => i !== index)
                            )
                          }
                          className="ml-3 text-red-400 hover:text-red-300"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#080808] p-4">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#D9A441]"
                />
                <span>
                  <span className="block text-sm font-semibold text-white">
                    Publish Photo
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    Published photos can appear in the gallery based on their visibility.
                  </span>
                </span>
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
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
                      Please wait...
                    </>
                  ) : (
                    <>
                      {editingPhoto ? (
                        <Pencil size={17} />
                      ) : (
                        <Upload size={17} />
                      )}
                      {editingPhoto ? "Save Changes" : "Upload Photos"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
