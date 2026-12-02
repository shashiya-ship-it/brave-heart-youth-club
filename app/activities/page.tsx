
"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  Building2,
  Trophy,
  HandHeart,
  GraduationCap,
  ArrowUpRight,
  ArrowLeft,
  X,
  Images,
  Loader2,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  {
    number: "01",
    title: "Community Development",
    subtitle: "ප්‍රජා සංවර්ධනය",
    description:
      "අපේ ගම සහ ප්‍රදේශයේ දියුණුව වෙනුවෙන් තරුණ අපි එකතු වී විවිධ සංවර්ධන වැඩසටහන් ක්‍රියාත්මක කිරීම.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Sports & Recreation",
    subtitle: "ක්‍රීඩා හා විනෝදාස්වාදය",
    description:
      "ක්‍රීඩාව තුළින් තරුණ පරපුරේ දක්ෂතා, සහයෝගීතාව සහ එකමුතුකම වර්ධනය කිරීම.",
    icon: Trophy,
  },
  {
    number: "03",
    title: "Social Services",
    subtitle: "සමාජ සේවා",
    description:
      "අවශ්‍යතා ඇති පුද්ගලයන්ට සහය වෙමින් අපේ සමාජයට යහපත් සේවයක් ලබාදීම.",
    icon: HandHeart,
  },
  {
    number: "04",
    title: "Youth Development",
    subtitle: "තරුණ සංවර්ධනය",
    description:
      "තරුණයන්ගේ නායකත්වය, දක්ෂතා සහ අනාගත හැකියාවන් වර්ධනය කිරීම.",
    icon: GraduationCap,
  },
];

type ClubActivity = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: string;
  image_url: string | null;
  image_urls: string[] | null;
  created_at: string;
};

export default function ActivitiesPage() {
  const supabase = useMemo(() => createClient(), []);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    null
  );
  const [activities, setActivities] = useState<ClubActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedCategory) return;

    let cancelled = false;

    const loadActivities = async () => {
      setLoading(true);
      setError("");
      setActivities([]);

      const { data, error } = await supabase
        .from("club_activities")
        .select(
          "id, title, subtitle, description, category, image_url, image_urls, created_at"
        )
        .eq("category", selectedCategory)
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        setError("Activities load කරන්න නොහැකි වුණා. නැවත උත්සාහ කරන්න.");
        console.error("Activities loading error:", error.message);
      } else {
        setActivities((data || []) as ClubActivity[]);
      }

      setLoading(false);
    };

    loadActivities();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, supabase]);

  const selectedCategoryDetails = categories.find(
    (category) => category.title === selectedCategory
  );

  const openCategory = (category: string) => {
  setSelectedCategory(category);

  setTimeout(() => {
    document.getElementById("category-activities")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 150);
};

  const closeCategory = () => {
    setSelectedCategory(null);
    setActivities([]);
    setError("");
  };

  const getPhotos = (activity: ClubActivity) => {
    if (activity.image_urls && activity.image_urls.length > 0) {
      return activity.image_urls;
    }

    return activity.image_url ? [activity.image_url] : [];
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-[#080808] px-6 pb-24 pt-40">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              What We Do
            </p>

            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-6xl">
              Our <span className="text-[#D9A441]">Activities</span>
            </h1>

            <p className="mt-7 text-base leading-8 text-white/60">
              අපේ තරුණ ශක්තිය එකතු කරමින් සමාජයේ යහපත වෙනුවෙන්
              විවිධ වැඩසටහන් සංවිධානය කිරීම අපගේ අරමුණයි.
              Together, we create a positive impact.
            </p>
          </div>

          {/* CATEGORY CARDS */}
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.title;

              return (
                <button
                  type="button"
                  key={category.number}
                  onClick={() =>
                    isSelected
                      ? closeCategory()
                      : openCategory(category.title)
                  }
                  aria-expanded={isSelected}
                  className={`group w-full rounded-2xl border p-7 text-left transition duration-300 hover:-translate-y-2 hover:border-[#D9A441]/50 ${
                    isSelected
                      ? "border-[#D9A441]/60 bg-[#D9A441]/10"
                      : "border-white/10 bg-white/[0.025]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold tracking-widest text-[#D9A441]/60">
                      {category.number}
                    </span>

                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-xl text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black ${
                        isSelected
                          ? "bg-[#D9A441] text-black"
                          : "bg-[#D9A441]/10"
                      }`}
                    >
                      <Icon size={26} />
                    </div>
                  </div>

                  <h2 className="mt-9 text-xl font-bold leading-snug text-white">
                    {category.title}
                  </h2>

                  <p className="mt-2 text-sm font-medium text-[#D9A441]">
                    {category.subtitle}
                  </p>

                  <p className="mt-5 text-sm leading-7 text-white/50">
                    {category.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9A441]">
                    {isSelected ? "Close Activities" : "Explore Activities"}
                    <ArrowUpRight
                      size={15}
                      className={`transition-transform ${
                        isSelected ? "rotate-45" : "group-hover:translate-x-1"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* SELECTED CATEGORY ACTIVITIES */}
          {selectedCategory && (
            <section
  className="mt-20 scroll-mt-28"
  id="category-activities"
>
              <div className="mb-8 flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#D9A441]">
                    Explore Our Work
                  </p>

                  <h2 className="mt-3 text-2xl font-bold text-white sm:text-4xl">
                    {selectedCategory}
                  </h2>

                  <p className="mt-2 text-sm text-white/50">
                    {selectedCategoryDetails?.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeCategory}
                  className="flex w-fit items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                >
                  <ArrowLeft size={16} />
                  Back to Categories
                </button>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2
                    size={35}
                    className="animate-spin text-[#D9A441]"
                  />
                  <p className="mt-4 text-sm text-white/50">
                    Loading activities...
                  </p>
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              ) : activities.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-16 text-center">
                  <Images
                    size={42}
                    className="mx-auto text-[#D9A441]/50"
                  />
                  <h3 className="mt-5 text-xl font-bold text-white">
                    No Activities Yet
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
                    මේ Category එකට තවම Activities එකතු කරලා නැහැ.
                    ඉදිරියේදී අපේ වැඩසටහන් මෙතැනින් බලාගන්න පුළුවන්.
                  </p>
                </div>
              ) : (
                <div className="grid gap-7 md:grid-cols-2">
                  {activities.map((activity) => {
                    const photos = getPhotos(activity);

                    return (
                      <article
                        key={activity.id}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition duration-300 hover:border-[#D9A441]/30"
                      >
                        {photos.length > 0 && (
                          <div
                            className={`grid gap-1 overflow-hidden ${
                              photos.length === 1
                                ? "grid-cols-1"
                                : "grid-cols-2"
                            }`}
                          >
                            {photos.slice(0, 4).map((photo, index) => (
                              <button
                                type="button"
                                key={`${activity.id}-${index}`}
                                onClick={() => setSelectedPhoto(photo)}
                                className={`group relative block overflow-hidden bg-white/5 ${
                                  photos.length === 1
                                    ? "h-72"
                                    : "h-40 sm:h-48"
                                } ${
                                  photos.length === 3 && index === 0
                                    ? "row-span-2 h-full min-h-80"
                                    : ""
                                }`}
                                aria-label={`View photo ${index + 1}`}
                              >
                                <img
                                  src={photo}
                                  alt={`${activity.title} - Photo ${index + 1}`}
                                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />

                                <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                                  <Images size={25} />
                                </span>

                                {index === 3 && photos.length > 4 && (
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/70 text-lg font-bold text-white">
                                    +{photos.length - 4} Photos
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="p-6 sm:p-7">
                          <div className="flex items-center gap-2 text-xs text-[#D9A441]">
                            <CalendarDays size={14} />
                            {new Date(activity.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              }
                            )}
                          </div>

                          <h3 className="mt-4 text-2xl font-bold text-white">
                            {activity.title}
                          </h3>

                          {activity.subtitle && (
                            <p className="mt-2 text-sm font-medium text-[#D9A441]">
                              {activity.subtitle}
                            </p>
                          )}

                          <p className="mt-5 whitespace-pre-line text-sm leading-8 text-white/55">
                            {activity.description}
                          </p>

                          {photos.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedPhoto(photos[0])}
                              className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9A441] transition hover:text-white"
                            >
                              <Images size={15} />
                              View Photos ({photos.length})
                              <ArrowUpRight size={15} />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <div className="mt-24 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 px-7 py-14 text-center sm:px-14">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Together We Are Stronger.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/60">
              එකමුතුකම, සහයෝගීතාව සහ කැපවීම තුළින් අපේ ප්‍රදේශයට
              යහපත් අනාගතයක් ගොඩනැගීම අපේ බලාපොරොත්තුවයි.
            </p>
          </div>
        </div>
      </main>

      {/* PHOTO LIGHTBOX */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-5 top-5 z-10 rounded-full border border-white/20 bg-black/50 p-3 text-white transition hover:border-[#D9A441] hover:text-[#D9A441]"
            aria-label="Close photo"
          >
            <X size={24} />
          </button>

          <img
            src={selectedPhoto}
            alt="Activity full size"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}

      <Footer />
    </>
  );
}
