
"use client";

import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  CalendarDays,
  MapPin,
  ArrowUpRight,
  X,
  Images,
  Loader2,
  CalendarX,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  "All Events",
  "Community Event",
  "Sports Event",
  "Social Event",
];

type ClubEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  event_date: string | null;
  location: string;
  image_url: string | null;
  image_urls: string[] | null;
  is_published: boolean;
  created_at: string;
};

export default function EventsPage() {
  const [supabase] = useState(() => createClient());

  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] =
    useState("All Events");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedGallery, setSelectedGallery] = useState<string[]>([]);

  const loadEvents = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("club_events")
      .select("*")
      .eq("is_published", true)
      .order("event_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Events loading error:", error.message);
      setEvents([]);
    } else {
      setEvents((data || []) as ClubEvent[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedImage(null);
      }

      if (e.key === "ArrowRight") {
        showNextImage();
      }

      if (e.key === "ArrowLeft") {
        showPreviousImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  });

  const formatDate = (date: string | null) => {
    if (!date) return "Coming Soon";

    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPhotos = (event: ClubEvent) => {
    if (event.image_urls && event.image_urls.length > 0) {
      return event.image_urls;
    }

    return event.image_url ? [event.image_url] : [];
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);

    setTimeout(() => {
      document.getElementById("events-list")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const openGallery = (photos: string[], index: number) => {
    setSelectedGallery(photos);
    setSelectedImageIndex(index);
    setSelectedImage(photos[index]);
  };

  const showNextImage = () => {
    if (selectedGallery.length <= 1) return;

    const nextIndex =
      (selectedImageIndex + 1) % selectedGallery.length;

    setSelectedImageIndex(nextIndex);
    setSelectedImage(selectedGallery[nextIndex]);
  };

  const showPreviousImage = () => {
    if (selectedGallery.length <= 1) return;

    const previousIndex =
      (selectedImageIndex - 1 + selectedGallery.length) %
      selectedGallery.length;

    setSelectedImageIndex(previousIndex);
    setSelectedImage(selectedGallery[previousIndex]);
  };

  const filteredEvents =
    selectedCategory === "All Events"
      ? events
      : events.filter(
          (event) => event.category === selectedCategory
        );

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-[#080808] px-6 pb-24 pt-40">
        <div className="mx-auto max-w-7xl">
          {/* PAGE HEADER */}

          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              Stay Connected
            </p>

            <h1 className="mt-5 text-4xl font-bold text-white sm:text-6xl">
              Our <span className="text-[#D9A441]">Events</span>
            </h1>

            <p className="mt-7 text-base leading-8 text-white/60">
              අපගේ ඉදිරි වැඩසටහන්, විශේෂ අවස්ථා සහ සමාජීය ක්‍රියාකාරකම්
              පිළිබඳ තොරතුරු මෙතැනින් දැනගන්න.
              Be part of our journey!
            </p>
          </div>

          {/* CATEGORY FILTERS */}

          <div className="mt-14">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#D9A441]">
              Explore Our Events
            </p>

            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategorySelect(category)}
                  className={`rounded-full border px-5 py-3 text-sm font-semibold transition duration-300 ${
                    selectedCategory === category
                      ? "border-[#D9A441] bg-[#D9A441] text-black"
                      : "border-white/10 bg-white/[0.025] text-white/60 hover:border-[#D9A441]/50 hover:text-[#D9A441]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* EVENTS LIST */}

          <div
            id="events-list"
            className="scroll-mt-32 mt-14"
          >
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white sm:text-3xl">
                  {selectedCategory === "All Events"
                    ? "All Club Events"
                    : selectedCategory}
                </h2>

                <p className="mt-2 text-sm text-white/40">
                  Discover our activities and upcoming events.
                </p>
              </div>

              <span className="rounded-full border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-2 text-xs font-semibold text-[#D9A441]">
                {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "Event" : "Events"}
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] py-24">
                <Loader2
                  size={35}
                  className="animate-spin text-[#D9A441]"
                />
                <p className="mt-5 text-sm text-white/50">
                  Loading events...
                </p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-20 text-center">
                <CalendarX
                  size={45}
                  className="mx-auto text-[#D9A441]/60"
                />

                <h3 className="mt-6 text-xl font-bold text-white">
                  No Events Available
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
                  මෙම කාණ්ඩය යටතේ දැනට ප්‍රකාශයට පත් කළ
                  වැඩසටහන් නොමැත. ඉදිරියේදී නැවත පැමිණ බලන්න.
                </p>

                {selectedCategory !== "All Events" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCategorySelect("All Events")
                    }
                    className="mt-7 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd62]"
                  >
                    View All Events
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event, index) => {
                  const photos = getPhotos(event);

                  return (
                    <article
                      key={event.id}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition duration-300 hover:-translate-y-2 hover:border-[#D9A441]/50"
                    >
                      {/* EVENT PHOTOS */}

                      {photos.length > 0 ? (
                        <div className="relative grid grid-cols-2 gap-1 overflow-hidden bg-[#111]">
                          {photos.slice(0, 4).map((photo, photoIndex) => (
                            <button
                              key={`${event.id}-${photoIndex}`}
                              type="button"
                              onClick={() =>
                                openGallery(photos, photoIndex)
                              }
                              className={`relative overflow-hidden ${
                                photos.length === 1
                                  ? "col-span-2"
                                  : "col-span-1"
                              }`}
                            >
                              <img
                                src={photo}
                                alt={`${event.title} photo ${photoIndex + 1}`}
                                className={`w-full object-cover transition duration-500 group-hover:scale-[1.02] ${
                                  photos.length === 1
                                    ? "h-64"
                                    : "h-40"
                                }`}
                              />

                              <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition hover:bg-black/30 hover:opacity-100">
                                <Images size={25} />
                              </span>

                              {photoIndex === 3 && photos.length > 4 && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-lg font-bold text-white">
                                  +{photos.length - 4}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex h-40 items-center justify-center bg-[#111] text-[#D9A441]/40">
                          <Images size={40} />
                        </div>
                      )}

                      <div className="p-7">
                        <div className="flex items-center justify-between gap-3">
                          <span className="rounded-full border border-[#D9A441]/30 px-4 py-2 text-xs font-semibold text-[#D9A441]">
                            {event.category}
                          </span>

                          <span className="text-sm font-bold text-white/20">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <h2 className="mt-7 text-2xl font-bold leading-snug text-white">
                          {event.title}
                        </h2>

                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-white/50">
                          {event.description}
                        </p>

                        <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
                          <div className="flex items-center gap-3 text-sm text-white/60">
                            <CalendarDays
                              size={17}
                              className="shrink-0 text-[#D9A441]"
                            />
                            {formatDate(event.event_date)}
                          </div>

                          <div className="flex items-center gap-3 text-sm text-white/60">
                            <MapPin
                              size={17}
                              className="shrink-0 text-[#D9A441]"
                            />
                            {event.location || "Wegalla"}
                          </div>
                        </div>

                        {photos.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openGallery(photos, 0)}
                            className="mt-5 flex items-center gap-2 text-xs font-semibold text-white/40 transition hover:text-[#D9A441]"
                          >
                            <Images size={15} />
                            View {photos.length}{" "}
                            {photos.length === 1 ? "Photo" : "Photos"}
                          </button>
                        )}

                        <div className="mt-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9A441]">
                          Brave Heart Youth Club
                          <ArrowUpRight size={15} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* BOTTOM CTA */}

          <div className="mt-20 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-10 text-center sm:p-14">
            <h2 className="text-3xl font-bold text-white">
              Be Part of Our Journey.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/60">
              අපගේ ඉදිරි වැඩසටහන් සමඟ එකතු වෙලා ඔබටත් අපේ ගමනේ
              කොටස්කරුවෙකු වන්න පුළුවන්.
            </p>
          </div>
        </div>
      </main>

      {/* IMAGE LIGHTBOX */}

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-5 top-5 z-20 rounded-full border border-white/20 bg-black/60 p-3 text-white transition hover:border-[#D9A441] hover:text-[#D9A441]"
            aria-label="Close image"
          >
            <X size={24} />
          </button>

          {selectedGallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPreviousImage();
                }}
                className="absolute left-3 z-20 rounded-full border border-white/20 bg-black/60 p-3 text-white transition hover:border-[#D9A441] hover:text-[#D9A441] sm:left-8"
                aria-label="Previous image"
              >
                <ChevronLeft size={27} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNextImage();
                }}
                className="absolute right-3 z-20 rounded-full border border-white/20 bg-black/60 p-3 text-white transition hover:border-[#D9A441] hover:text-[#D9A441] sm:right-8"
                aria-label="Next image"
              >
                <ChevronRight size={27} />
              </button>
            </>
          )}

          <div
            className="flex max-h-[90vh] max-w-6xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Event photo enlarged"
              className="max-h-[78vh] max-w-full rounded-xl object-contain"
            />

            {selectedGallery.length > 1 && (
              <p className="mt-5 text-sm text-white/60">
                {selectedImageIndex + 1} / {selectedGallery.length}
              </p>
            )}
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
