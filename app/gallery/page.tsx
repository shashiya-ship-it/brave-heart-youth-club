
"use client";

import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/client";
import {
  Images,
  Camera,
  Loader2,
  X,
  LockKeyhole,
  RefreshCw,
} from "lucide-react";

type GalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  image_path: string;
  visibility: string;
  is_published: boolean;
  created_at: string;
  imageUrl: string;
};

const categories = [
  "Club Activities",
  "Community Events",
  "Sports & Recreation",
  "Social Services",
  "Youth Programmes",
  "Special Moments",
];

export default function GalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Photos");
  const [selectedPhoto, setSelectedPhoto] =
    useState<GalleryPhoto | null>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      let canViewMembersOnly = false;

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, approval_status")
          .eq("id", user.id)
          .maybeSingle();

        canViewMembersOnly =
          profile?.approval_status === "approved" ||
          profile?.role === "admin" ||
          profile?.role === "creator";
      }

      let query = supabase
        .from("gallery_items")
        .select(
          "id, title, description, category, image_path, visibility, is_published, created_at"
        )
        .eq("is_published", true);

      if (!canViewMembersOnly) {
        query = query.eq("visibility", "public");
      }

      const { data, error: queryError } = await query.order(
        "created_at",
        { ascending: false }
      );

      if (queryError) throw queryError;

      const galleryPhotos: GalleryPhoto[] = [];

      for (const photo of data || []) {
        const { data: signedData, error: signedError } =
          await supabase.storage
            .from("gallery")
            .createSignedUrl(photo.image_path, 3600);

        if (signedError) {
          console.error("Gallery image URL error:", signedError);
          continue;
        }

        galleryPhotos.push({
          ...photo,
          imageUrl: signedData.signedUrl,
        });
      }

      setPhotos(galleryPhotos);
    } catch (err: unknown) {
      console.error("PUBLIC GALLERY ERROR:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "message" in err
          ? String(err.message)
          : "Unable to load gallery photos.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const filteredPhotos =
    selectedCategory === "All Photos"
      ? photos
      : photos.filter(
          (photo) => photo.category === selectedCategory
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
                {photos.length} Photos
              </span>

              <button
                type="button"
                onClick={loadPhotos}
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

          {/* CATEGORY FILTER */}
          <div className="mt-12">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-white/40">
              Explore Categories
            </p>

            <div className="flex flex-wrap gap-3">
              {["All Photos", ...categories].map((category) => {
                const active = selectedCategory === category;

                const count =
                  category === "All Photos"
                    ? photos.length
                    : photos.filter(
                        (photo) => photo.category === category
                      ).length;

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full border px-5 py-3 text-sm font-semibold transition duration-300 ${
                      active
                        ? "border-[#D9A441] bg-[#D9A441] text-black shadow-lg shadow-[#D9A441]/10"
                        : "border-white/10 bg-white/[0.03] text-white/60 hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                    }`}
                  >
                    {category}
                    <span
                      className={`ml-2 text-xs ${
                        active ? "text-black/60" : "text-white/30"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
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
                onClick={loadPhotos}
                className="mt-5 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black"
              >
                Try Again
              </button>
            </div>
          )}

          {/* SELECTED CATEGORY */}
          {!loading && !error && (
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
                  {filteredPhotos.length} Photos
                </span>
              </div>

              {filteredPhotos.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredPhotos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setSelectedPhoto(photo)}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111111] text-left transition duration-300 hover:-translate-y-1 hover:border-[#D9A441]/50"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#151515]">
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />

                        {photo.visibility !== "public" && (
                          <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-[#D9A441]/40 bg-black/80 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                            <LockKeyhole size={13} />
                            Members Only
                          </span>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-70" />

                        <span className="absolute bottom-4 left-5 text-xs font-bold tracking-widest text-[#D9A441]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 p-5">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-white">
                            {photo.title}
                          </h3>

                          {photo.description && (
                            <p className="mt-2 line-clamp-2 text-xs leading-6 text-white/40">
                              {photo.description}
                            </p>
                          )}
                        </div>

                        <Camera
                          size={19}
                          className="shrink-0 text-[#D9A441] transition group-hover:scale-110"
                        />
                      </div>
                    </button>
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
                      No Photos in This Category
                    </h3>

                    <p className="mt-2 text-sm text-white/40">
                      Photos will appear here when uploaded.
                    </p>

                    {selectedCategory !== "All Photos" && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory("All Photos")}
                        className="mt-5 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-white"
                      >
                        View All Photos
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>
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
