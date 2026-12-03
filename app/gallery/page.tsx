"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/client";
import {
  Images,
  Loader2,
  X,
  RefreshCw,
  Camera,
} from "lucide-react";

import PublicAlbumCard from "./components/PublicAlbumCard";
import PublicAlbumPhotos from "./components/PublicAlbumPhotos";

import {
  galleryCategories,
  type GalleryAlbum,
  type GalleryPhoto,
} from "./components/GalleryTypes";

export default function GalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All Albums");
  const [selectedAlbumId, setSelectedAlbumId] =
    useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] =
    useState<GalleryPhoto | null>(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      // Load published albums allowed by Supabase RLS.
      const { data: albumData, error: albumError } = await supabase
        .from("gallery_albums")
        .select(
          "id, title, description, category, visibility, created_at"
        )
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (albumError) throw albumError;

      // Load published photos allowed by Supabase RLS.
      const { data: photoData, error: photoError } = await supabase
        .from("gallery_items")
        .select(
          "id, album_id, title, description, category, image_path, visibility, created_at"
        )
        .eq("is_published", true)
        .not("album_id", "is", null)
        .order("created_at", { ascending: false });

      if (photoError) throw photoError;

      const photosWithUrls = await Promise.all(
        (photoData || []).map(async (photo) => {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from("gallery")
              .createSignedUrl(photo.image_path, 3600);

          if (signedError || !signedData) {
            console.error(
              "Gallery image URL error:",
              photo.image_path,
              signedError
            );
            return null;
          }

          return {
            id: photo.id,
            title: photo.title,
            description: photo.description,
            category: photo.category,
            image_path: photo.image_path,
            visibility: photo.visibility as "public" | "members",
            created_at: photo.created_at,
            imageUrl: signedData.signedUrl,
            album_id: photo.album_id,
          };
        })
      );

      const validPhotos = photosWithUrls.filter(
        (photo): photo is NonNullable<typeof photo> => photo !== null
      );

      const galleryAlbums: GalleryAlbum[] = (albumData || []).map(
        (album) => {
          const albumPhotos = validPhotos
            .filter((photo) => photo.album_id === album.id)
            .map(({ album_id, ...photo }) => photo);

          return {
            id: album.id,
            title: album.title,
            description: album.description,
            category: album.category,
            visibility: album.visibility as "public" | "members",
            created_at: album.created_at,
            photos: albumPhotos,
            coverImage: albumPhotos[0]?.imageUrl || "",
          };
        }
      );

      setAlbums(galleryAlbums);
    } catch (err: unknown) {
      console.error("PUBLIC GALLERY ERROR:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "message" in err
          ? String(err.message)
          : "Unable to load gallery albums.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const selectedAlbum = albums.find(
    (album) => album.id === selectedAlbumId
  );

  const filteredAlbums = useMemo(() => {
    if (selectedCategory === "All Albums") return albums;

    return albums.filter(
      (album) => album.category === selectedCategory
    );
  }, [albums, selectedCategory]);

  const totalPhotos = albums.reduce(
    (total, album) => total + album.photos.length,
    0
  );

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#080808] px-6 pb-24 pt-40">
        <div className="mx-auto max-w-7xl">
          {/* HEADER */}
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              Our Memories
            </p>

            <h1 className="mt-5 text-4xl font-bold text-white sm:text-6xl">
              Photo <span className="text-[#D9A441]">Gallery</span>
            </h1>

            <p className="mt-7 text-base leading-8 text-white/60">
              අපේ Club එකේ විශේෂ අවස්ථා, වැඩසටහන් සහ සුන්දර
              මතකයන් එකම තැනකින් බලන්න.
              Every picture tells a story.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/40">
              <span className="flex items-center gap-2">
                <Images size={16} className="text-[#D9A441]" />
                {albums.length} Albums
              </span>

              <span className="flex items-center gap-2">
                <Camera size={16} className="text-[#D9A441]" />
                {totalPhotos} Photos
              </span>

              <button
                type="button"
                onClick={loadGallery}
                disabled={loading}
                className="flex items-center gap-2 text-[#D9A441] transition hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh Gallery
              </button>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <Loader2
                  size={38}
                  className="mx-auto animate-spin text-[#D9A441]"
                />
                <p className="mt-4 text-sm text-white/50">
                  Loading our memories...
                </p>
              </div>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="mt-14 rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
              <p className="text-sm text-red-400">{error}</p>

              <button
                type="button"
                onClick={loadGallery}
                className="mt-5 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black"
              >
                Try Again
              </button>
            </div>
          )}

          {/* GALLERY CONTENT */}
          {!loading && !error && (
            <>
              {selectedAlbum ? (
                <PublicAlbumPhotos
                  album={selectedAlbum}
                  onBack={() => setSelectedAlbumId(null)}
                  onPhotoClick={setSelectedPhoto}
                />
              ) : (
                <>
                  {/* CATEGORY FILTER */}
                  <div className="mt-12">
                    <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-white/40">
                      Explore Categories
                    </p>

                    <div className="flex flex-wrap gap-3">
                      {["All Albums", ...galleryCategories].map(
                        (category) => {
                          const active =
                            selectedCategory === category;

                          const count =
                            category === "All Albums"
                              ? albums.length
                              : albums.filter(
                                  (album) =>
                                    album.category === category
                                ).length;

                          return (
                            <button
                              key={category}
                              type="button"
                              onClick={() =>
                                setSelectedCategory(category)
                              }
                              className={`rounded-full border px-5 py-3 text-sm font-semibold transition duration-300 ${
                                active
                                  ? "border-[#D9A441] bg-[#D9A441] text-black shadow-lg shadow-[#D9A441]/10"
                                  : "border-white/10 bg-white/[0.03] text-white/60 hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                              }`}
                            >
                              {category}
                              <span
                                className={`ml-2 text-xs ${
                                  active
                                    ? "text-black/60"
                                    : "text-white/30"
                                }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* ALBUM LIST */}
                  <section className="mt-12">
                    <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                      <div>
                        <p className="text-xs font-bold tracking-[0.25em] text-[#D9A441]">
                          SELECTED CATEGORY
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-white">
                          {selectedCategory}
                        </h2>
                      </div>

                      <span className="rounded-full border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-2 text-xs text-[#D9A441]">
                        {filteredAlbums.length} Albums
                      </span>
                    </div>

                    {filteredAlbums.length > 0 ? (
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredAlbums.map((album) => (
                          <PublicAlbumCard
                            key={album.id}
                            album={album}
                            onClick={() =>
                              setSelectedAlbumId(album.id)
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015]">
                        <div className="text-center">
                          <Images
                            size={42}
                            className="mx-auto text-[#D9A441]/50"
                          />

                          <h3 className="mt-5 text-lg font-bold text-white">
                            No Albums Found
                          </h3>

                          <p className="mt-2 text-sm text-white/40">
                            Albums will appear here when published.
                          </p>

                          {selectedCategory !== "All Albums" && (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedCategory("All Albums")
                              }
                              className="mt-5 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-white"
                            >
                              View All Albums
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                </>
              )}
            </>
          )}

          {/* BOTTOM SECTION */}
          <div className="mt-20 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-10 text-center sm:p-14">
            <h2 className="text-3xl font-bold text-white">
              Memories That Bring Us Together.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/60">
              එකමුතුකමෙන් ගොඩනැගෙන හැම මතකයක්ම අපේ ගමනේ
              වටිනා කොටසක්.
            </p>
          </div>
        </div>
      </main>

      {/* IMAGE PREVIEW */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-5 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-6 top-6 z-10 rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:bg-[#D9A441] hover:text-black"
          >
            <X size={22} />
          </button>

          <div
            className="w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.title}
              className="mx-auto max-h-[75vh] w-full rounded-xl object-contain"
            />

            <div className="mt-5 text-center">
              <h2 className="text-xl font-bold text-white">
                {selectedPhoto.title}
              </h2>

              {selectedPhoto.description && (
                <p className="mt-2 text-sm text-white/50">
                  {selectedPhoto.description}
                </p>
              )}

              <p className="mt-2 text-xs text-[#D9A441]">
                {selectedPhoto.category}
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}