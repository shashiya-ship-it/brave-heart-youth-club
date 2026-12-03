
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Images,
  Plus,
  Search,
  Upload,
  ImagePlus,
  Loader2,
  RefreshCw,
  Globe,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FolderPlus,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import AlbumCard, {
  type GalleryAlbum,
} from "./components/AlbumCard";

import AlbumModal from "./components/AlbumModal";

import AlbumPhotos, {
  type AlbumPhoto,
} from "./components/AlbumPhotos";

interface GalleryPhoto extends AlbumPhoto {
  album_id: string | null;
  created_by: string | null;
  updated_at: string;
}

interface AlbumFormData {
  title: string;
  description: string;
  category: string;
  visibility: "public" | "members";
  is_published: boolean;
}

interface GalleryAlbumRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  visibility: "public" | "members";
  is_published: boolean;
  created_at: string;
}

const categories = [
  "Club Activities",
  "Community Events",
  "Sports & Recreation",
  "Social Services",
  "Youth Programmes",
  "Special Moments",
];

const supabase = createClient();

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [deletingAlbumId, setDeletingAlbumId] = useState<string | null>(
    null
  );

  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [visibilityFilter, setVisibilityFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(
    null
  );

  const [currentAlbum, setCurrentAlbum] = useState<GalleryAlbum | null>(
    null
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------------------------
  // LOAD ALBUMS AND PHOTOS
  // --------------------------------------------------

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [albumResult, photoResult] = await Promise.all([
        supabase
          .from("gallery_albums")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("gallery_items")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (albumResult.error) throw albumResult.error;
      if (photoResult.error) throw photoResult.error;

      const photoItems: GalleryPhoto[] = await Promise.all(
        (photoResult.data || []).map(async (photo) => {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from("gallery")
              .createSignedUrl(photo.image_path, 3600);

          if (signedError) {
            console.error("Gallery image URL error:", signedError);
          }

          return {
            ...photo,
            imageUrl: signedData?.signedUrl || "",
          } as GalleryPhoto;
        })
      );

      const albumItems: GalleryAlbum[] = (
        (albumResult.data || []) as GalleryAlbumRow[]
      ).map((album) => {
        const albumPhotos = photoItems.filter(
          (photo) => photo.album_id === album.id
        );

        return {
          ...album,
          photoCount: albumPhotos.length,
          coverImage: albumPhotos[0]?.imageUrl || "",
        };
      });

      setPhotos(photoItems);
      setAlbums(albumItems);
    } catch (err: unknown) {
      console.error("GALLERY LOAD ERROR:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Unable to load gallery.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  // --------------------------------------------------
  // UNSORTED PHOTOS
  // --------------------------------------------------

  const unsortedPhotos = photos.filter(
    (photo) => !photo.album_id
  );

  const unsortedAlbum: GalleryAlbum = {
    id: "unsorted",
    title: "Unsorted Photos",
    description: "Photos that have not been added to an album yet.",
    category: "Club Activities",
    visibility: "public",
    is_published: true,
    created_at:
      unsortedPhotos[0]?.created_at || new Date().toISOString(),
    photoCount: unsortedPhotos.length,
    coverImage: unsortedPhotos[0]?.imageUrl || "",
  };

  const visibleAlbums = useMemo(() => {
    return albums.filter((album) => {
      const searchMatch =
        album.title.toLowerCase().includes(search.toLowerCase()) ||
        (album.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const categoryMatch =
        category === "All Categories" ||
        album.category === category;

      const visibilityMatch =
        visibilityFilter === "All" ||
        (visibilityFilter === "Public" &&
          album.visibility === "public") ||
        (visibilityFilter === "Members Only" &&
          album.visibility === "members");

      return searchMatch && categoryMatch && visibilityMatch;
    });
  }, [albums, search, category, visibilityFilter]);

  // --------------------------------------------------
  // ALBUM MODAL
  // --------------------------------------------------

  function openCreateModal() {
    setEditingAlbum(null);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(album: GalleryAlbum) {
    if (album.id === "unsorted") return;

    setEditingAlbum(album);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingAlbum(null);
  }

  async function handleAlbumSubmit(data: AlbumFormData) {
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      if (editingAlbum) {
        const { error: updateError } = await supabase
          .from("gallery_albums")
          .update({
            title: data.title,
            description: data.description || null,
            category: data.category,
            visibility: data.visibility,
            is_published: data.is_published,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingAlbum.id);

        if (updateError) throw updateError;

        // Keep photos synchronized with album visibility.
        const { error: photoUpdateError } = await supabase
          .from("gallery_items")
          .update({
            visibility: data.visibility,
            is_published: data.is_published,
            category: data.category,
            description: data.description || null,
            updated_at: new Date().toISOString(),
          })
          .eq("album_id", editingAlbum.id);

        if (photoUpdateError) throw photoUpdateError;

        setSuccess("Album updated successfully.");
      } else {
        const { error: insertError } = await supabase
          .from("gallery_albums")
          .insert({
            title: data.title,
            description: data.description || null,
            category: data.category,
            visibility: data.visibility,
            is_published: data.is_published,
            created_by: user.id,
          });

        if (insertError) throw insertError;

        setSuccess("Album created successfully.");
      }

      setModalOpen(false);
      setEditingAlbum(null);

      await loadGallery();
    } catch (err: unknown) {
      console.error("ALBUM SAVE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save album."
      );
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // OPEN ALBUM
  // --------------------------------------------------

  function openAlbum(album: GalleryAlbum) {
    setCurrentAlbum(album);
    setError("");
    setSuccess("");
  }

  function closeAlbum() {
    setCurrentAlbum(null);
    setError("");
    setSuccess("");
  }

  const currentAlbumPhotos = currentAlbum
    ? photos.filter((photo) =>
        currentAlbum.id === "unsorted"
          ? !photo.album_id
          : photo.album_id === currentAlbum.id
      )
    : [];

  // --------------------------------------------------
  // DELETE ALBUM
  // --------------------------------------------------

  async function handleDeleteAlbum(album: GalleryAlbum) {
    if (album.id === "unsorted") return;

    const confirmed = window.confirm(
      `Delete album "${album.title}"?\n\nIts photos will be kept in Unsorted Photos.`
    );

    if (!confirmed) return;

    setDeletingAlbumId(album.id);
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("gallery_albums")
        .delete()
        .eq("id", album.id);

      if (deleteError) throw deleteError;

      setSuccess(
        "Album deleted. Its photos have been kept in Unsorted Photos."
      );

      if (currentAlbum?.id === album.id) {
        setCurrentAlbum(null);
      }

      await loadGallery();
    } catch (err: unknown) {
      console.error("ALBUM DELETE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete album."
      );
    } finally {
      setDeletingAlbumId(null);
    }
  }

  // --------------------------------------------------
  // PUBLISH / HIDE ALBUM
  // --------------------------------------------------

  async function handleTogglePublished(album: GalleryAlbum) {
    if (album.id === "unsorted") return;

    setError("");
    setSuccess("");

    try {
      const newStatus = !album.is_published;

      const { error: updateError } = await supabase
        .from("gallery_albums")
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", album.id);

      if (updateError) throw updateError;

      // Synchronize all photos in the album.
      const { error: photoUpdateError } = await supabase
        .from("gallery_items")
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("album_id", album.id);

      if (photoUpdateError) throw photoUpdateError;

      setSuccess(
        newStatus
          ? "Album published successfully."
          : "Album hidden successfully."
      );

      await loadGallery();
    } catch (err: unknown) {
      console.error("ALBUM PUBLISH ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update album."
      );
    }
  }

  // --------------------------------------------------
  // UPLOAD PHOTOS TO ALBUM
  // --------------------------------------------------

  async function handleUploadPhotos(files: File[]) {
    if (!currentAlbum || files.length === 0) return;

    setUploading(true);
    setError("");
    setSuccess("");

    const uploadedPaths: string[] = [];

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      for (let index = 0; index < files.length; index++) {
        const file = files[index];

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error(`${file.name}: Only JPG, PNG and WEBP are allowed.`);
        }

        if (file.size > 50 * 1024 * 1024) {
          throw new Error(`${file.name}: Maximum file size is 50MB.`);
        }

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
        title: files[index].name.replace(/\.[^/.]+$/, ""),
        description: currentAlbum.description || null,
        category: currentAlbum.category,
        image_path: path,
        visibility: currentAlbum.visibility,
        is_published: currentAlbum.is_published,
        album_id:
          currentAlbum.id === "unsorted"
            ? null
            : currentAlbum.id,
        created_by: user.id,
      }));

      const { error: insertError } = await supabase
        .from("gallery_items")
        .insert(rows);

      if (insertError) throw insertError;

      setSuccess(
        `${files.length} photo(s) added to ${currentAlbum.title}.`
      );

      await loadGallery();
    } catch (err: unknown) {
      console.error("ALBUM PHOTO UPLOAD ERROR:", err);

      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("gallery")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Upload cleanup error:", cleanupError);
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload photos."
      );
    } finally {
      setUploading(false);
    }
  }

  // --------------------------------------------------
  // DELETE PHOTO
  // --------------------------------------------------

  async function handleDeletePhoto(photo: AlbumPhoto) {
    const confirmed = window.confirm(
      `Permanently delete "${photo.title}"?`
    );

    if (!confirmed) return;

    setDeletingPhotoId(photo.id);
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
        console.error("PHOTO STORAGE DELETE ERROR:", storageError);
      }

      setSuccess("Photo deleted successfully.");

      await loadGallery();
    } catch (err: unknown) {
      console.error("PHOTO DELETE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete photo."
      );
    } finally {
      setDeletingPhotoId(null);
    }
  }

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const publicCount = albums.filter(
    (album) => album.visibility === "public"
  ).length;

  const membersCount = albums.filter(
    (album) => album.visibility === "members"
  ).length;

  // --------------------------------------------------
  // MAIN VIEW
  // --------------------------------------------------

  return (
    <section className="p-6 sm:p-10">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-[#D9A441]">
            CONTENT MANAGEMENT
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            Gallery Management
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage your youth club albums, photos and memories.
          </p>
        </div>

        {!currentAlbum && (
          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 font-bold text-black transition hover:bg-[#edbd61]"
          >
            <FolderPlus size={19} />
            Create Album
          </button>
        )}
      </div>

      {/* ALERTS */}

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* ALBUM DETAILS VIEW */}

      {currentAlbum ? (
        <div className="mt-8">
          <AlbumPhotos
            album={currentAlbum}
            photos={currentAlbumPhotos}
            loading={loading}
            uploading={uploading}
            deletingId={deletingPhotoId}
            onBack={closeAlbum}
            onUpload={handleUploadPhotos}
            onDelete={handleDeletePhoto}
          />
        </div>
      ) : (
        <>
          {/* STATISTICS */}

          <div className="mt-9 grid gap-5 sm:grid-cols-3">
            {[
              {
                label: "Total Albums",
                value: albums.length,
                icon: Images,
              },
              {
                label: "Public Albums",
                value: publicCount,
                icon: Globe,
              },
              {
                label: "Members Only",
                value: membersCount,
                icon: LockKeyhole,
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#111111] p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">
                      {stat.label}
                    </p>

                    <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
                      <Icon size={20} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-bold text-white">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* ALBUMS SECTION */}

          <section className="mt-9 overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">

            <div className="border-b border-white/10 p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Photo Albums
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Open an album to manage its photos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={loadGallery}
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

              {/* SEARCH AND FILTERS */}

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search albums..."
                    className="w-full rounded-xl border border-white/10 bg-[#080808] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-[#D9A441]/50"
                  />
                </div>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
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
                  onChange={(event) =>
                    setVisibilityFilter(event.target.value)
                  }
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
                  <Loader2
                    size={32}
                    className="animate-spin text-[#D9A441]"
                  />

                  <p className="mt-4 text-sm">
                    Loading gallery albums...
                  </p>
                </div>
              ) : (
                <>
                  {/* UNSORTED PHOTOS */}

                  {unsortedPhotos.length > 0 && (
                    <div className="mb-8">
                      <div className="mb-4">
                        <h3 className="font-bold text-white">
                          Unsorted Photos
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Existing photos that are not assigned to an album.
                        </p>
                      </div>

                      <div className="max-w-sm">
                        <AlbumCard
                          album={unsortedAlbum}
                          onOpen={openAlbum}
                          onEdit={() => {}}
                          onDelete={() => {}}
                          onTogglePublished={() => {}}
                        />
                      </div>
                    </div>
                  )}

                  {/* ALBUM GRID */}

                  {visibleAlbums.length === 0 ? (
                    <div className="py-16 text-center">
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D9A441]/20 bg-[#D9A441]/5 text-[#D9A441]">
                        <ImagePlus size={36} />
                      </div>

                      <h3 className="mt-6 text-xl font-bold text-white">
                        {albums.length === 0
                          ? "No Albums Yet"
                          : "No Matching Albums"}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                        {albums.length === 0
                          ? "Create your first album and start organizing your club memories."
                          : "Try changing your search or filters."}
                      </p>

                      {albums.length === 0 && (
                        <button
                          type="button"
                          onClick={openCreateModal}
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd61]"
                        >
                          <Plus size={17} />
                          Create Your First Album
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="mb-5">
                        <p className="text-sm text-gray-500">
                          Showing{" "}
                          <span className="font-semibold text-white">
                            {visibleAlbums.length}
                          </span>{" "}
                          album(s)
                        </p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {visibleAlbums.map((album) => (
                          <div key={album.id} className="relative">
                            <AlbumCard
                              album={album}
                              onOpen={openAlbum}
                              onEdit={openEditModal}
                              onDelete={handleDeleteAlbum}
                              onTogglePublished={handleTogglePublished}
                            />

                            {deletingAlbumId === album.id && (
                              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/70">
                                <Loader2
                                  size={30}
                                  className="animate-spin text-[#D9A441]"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </section>
        </>
      )}

      {/* CREATE / EDIT ALBUM MODAL */}

      <AlbumModal
        open={modalOpen}
        album={editingAlbum}
        saving={saving}
        onClose={closeModal}
        onSubmit={handleAlbumSubmit}
      />
    </section>
  );
}
