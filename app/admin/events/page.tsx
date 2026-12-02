
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Loader2,
  RefreshCw,
  Search,
  Save,
  ImagePlus,
  Images,
  MapPin,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  "Community Event",
  "Sports Event",
  "Social Event",
] as const;

type ClubEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  event_date: string | null;
  location: string;
  image_url: string | null;
  image_urls: string[];
  is_published: boolean;
  created_at: string;
};

type ExistingPhoto = {
  url: string;
  path: string | null;
};

const emptyForm = {
  title: "",
  description: "",
  category: "Community Event",
  event_date: "",
  location: "Wegalla",
};

const MAX_IMAGE_SIZE = 50 * 1024 * 1024;
const MAX_PHOTOS = 20;

export default function AdminEventsPage() {
  const [supabase] = useState(() => createClient());

  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>([]);
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [newPhotoPreviews, setNewPhotoPreviews] = useState<string[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [error, setError] = useState("");

  const getImagePath = (url: string): string | null => {
    const marker = "/storage/v1/object/public/events/";
    const index = url.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      url.substring(index + marker.length).split("?")[0]
    );
  };

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("club_events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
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
    const previews = newPhotos.map((file) => URL.createObjectURL(file));
    setNewPhotoPreviews(previews);

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPhotos]);

  const resetForm = () => {
    setForm(emptyForm);
    setExistingPhotos([]);
    setNewPhotos([]);
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setExistingPhotos([]);
    setNewPhotos([]);
    setShowForm(true);
  };

  const openEditForm = (item: ClubEvent) => {
    const urls =
      item.image_urls?.length > 0
        ? item.image_urls
        : item.image_url
          ? [item.image_url]
          : [];

    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      event_date: item.event_date || "",
      location: item.location || "Wegalla",
    });

    setExistingPhotos(
      urls.map((url) => ({
        url,
        path: getImagePath(url),
      }))
    );

    setNewPhotos([]);
    setShowForm(true);
  };

  const handlePhotosChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";

    const validFiles: File[] = [];

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert(`${file.name}: Only JPG, PNG and WebP images are allowed.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        alert(`${file.name}: Image size must be less than 50MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const availableSlots =
      MAX_PHOTOS - existingPhotos.length - newPhotos.length;

    if (availableSlots <= 0) {
      alert(`Maximum ${MAX_PHOTOS} photos are allowed per event.`);
      return;
    }

    if (validFiles.length > availableSlots) {
      alert(`You can add only ${availableSlots} more photo(s).`);
    }

    setNewPhotos((previous) => [
      ...previous,
      ...validFiles.slice(0, availableSlots),
    ]);
  };

  const removeExistingPhoto = (index: number) => {
    setExistingPhotos((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const removeNewPhoto = (index: number) => {
    setNewPhotos((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const uploadPhoto = async (file: File, eventId: string) => {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${eventId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("events")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("events")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const deletePhotoFiles = async (urls: string[]) => {
    const paths = urls
      .map((url) => getImagePath(url))
      .filter((path): path is string => Boolean(path));

    if (paths.length === 0) return;

    const { error } = await supabase.storage
      .from("events")
      .remove(paths);

    if (error) {
      console.error("Photo deletion failed:", error.message);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      alert("Please enter the event title and description.");
      return;
    }

    if (!form.location.trim()) {
      alert("Please enter the event location.");
      return;
    }

    setSaving(true);

    const uploadedUrls: string[] = [];

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        event_date: form.event_date || null,
        location: form.location.trim(),
      };

      let eventId = editingId;

      if (editingId) {
        const { error } = await supabase
          .from("club_events")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("club_events")
          .insert({
            ...payload,
            image_url: null,
            image_urls: [],
            is_published: false,
          })
          .select("id")
          .single();

        if (error) throw error;

        eventId = data.id;
      }

      if (!eventId) throw new Error("Event ID not found.");

      for (const file of newPhotos) {
        const url = await uploadPhoto(file, eventId);
        uploadedUrls.push(url);
      }

      const finalUrls = [
        ...existingPhotos.map((photo) => photo.url),
        ...uploadedUrls,
      ];

      const { error: imageUpdateError } = await supabase
        .from("club_events")
        .update({
          image_urls: finalUrls,
          image_url: finalUrls[0] || null,
        })
        .eq("id", eventId);

      if (imageUpdateError) throw imageUpdateError;

      if (editingId) {
        const original = events.find((item) => item.id === editingId);

        const originalUrls =
  (original?.image_urls?.length ?? 0) > 0
    ? original!.image_urls!
    : original?.image_url
      ? [original.image_url]
      : [];

        const retainedUrls = new Set(finalUrls);

        const removedUrls = originalUrls.filter(
          (url) => !retainedUrls.has(url)
        );

        if (removedUrls.length > 0) {
          await deletePhotoFiles(removedUrls);
        }
      }

      resetForm();
      await loadEvents();
    } catch (err) {
      if (uploadedUrls.length > 0) {
        await deletePhotoFiles(uploadedUrls);
      }

      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: ClubEvent) => {
    const { error } = await supabase
      .from("club_events")
      .update({ is_published: !item.is_published })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadEvents();
  };

  const deleteEvent = async (item: ClubEvent) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("club_events")
      .delete()
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    const urls =
      item.image_urls?.length > 0
        ? item.image_urls
        : item.image_url
          ? [item.image_url]
          : [];

    await deletePhotoFiles(urls);
    await loadEvents();
  };

  const filteredEvents = events.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Published" && item.is_published) ||
      (filter === "Hidden" && !item.is_published);

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    return matchesSearch && matchesFilter && matchesCategory;
  });

  const publishedCount = events.filter((item) => item.is_published).length;
  const hiddenCount = events.length - publishedCount;

  return (
    <div className="min-h-screen bg-[#080808] px-5 py-8 text-[#F5F1E8] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#D9A441]">
              <CalendarDays size={20} />
              <span className="text-xs font-semibold tracking-[0.2em]">
                CLUB MANAGEMENT
              </span>
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Events Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage and publish your youth club events.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 font-bold text-black transition hover:bg-[#edbd62]"
          >
            <Plus size={19} />
            Add Event
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Events", value: events.length },
            { label: "Published", value: publishedCount },
            { label: "Hidden", value: hiddenCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#111111] p-5"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-[#D9A441]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full rounded-xl border border-white/10 bg-[#111] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#D9A441]/50"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none focus:border-[#D9A441]/50"
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none focus:border-[#D9A441]/50"
            >
              <option value="All">All Events</option>
              <option value="Published">Published</option>
              <option value="Hidden">Hidden</option>
            </select>

            <button
              type="button"
              onClick={loadEvents}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-400 hover:border-[#D9A441]/40 hover:text-[#D9A441]"
              aria-label="Refresh events"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20 text-[#D9A441]">
            <Loader2 className="animate-spin" size={30} />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111] px-5 py-16 text-center">
            <CalendarDays className="mx-auto mb-4 text-gray-600" size={38} />
            <h3 className="text-lg font-semibold">No Events Found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Add your first club event to get started.
            </p>

            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black"
            >
              Add Event
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredEvents.map((item) => {
              const photos =
                item.image_urls?.length > 0
                  ? item.image_urls
                  : item.image_url
                    ? [item.image_url]
                    : [];

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#111111] p-5 transition hover:border-[#D9A441]/30"
                >
                  {photos.length > 0 && (
                    <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {photos.slice(0, 6).map((url, index) => (
                        <div
                          key={url}
                          className="overflow-hidden rounded-lg"
                        >
                          <img
                            src={url}
                            alt={`${item.title} ${index + 1}`}
                            className="h-28 w-full object-cover"
                          />
                        </div>
                      ))}

                      {photos.length > 6 && (
                        <div className="flex h-28 items-center justify-center rounded-lg bg-white/5 text-sm text-[#D9A441]">
                          +{photos.length - 6} more
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-1 text-xs text-[#D9A441]">
                        {item.category}
                      </span>

                      <h3 className="mt-4 text-xl font-bold">{item.title}</h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                        item.is_published
                          ? "bg-green-500/10 text-green-400"
                          : "bg-gray-500/10 text-gray-400"
                      }`}
                    >
                      {item.is_published ? "Published" : "Hidden"}
                    </span>
                  </div>

                  <p className="line-clamp-3 text-sm leading-7 text-gray-400">
                    {item.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={14} className="text-[#D9A441]" />
                      {item.event_date
                        ? new Date(`${item.event_date}T00:00:00`).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "Date not set"}
                    </span>

                    <span className="flex items-center gap-2">
                      <MapPin size={14} className="text-[#D9A441]" />
                      {item.location}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    {photos.length} photo{photos.length === 1 ? "" : "s"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                    >
                      {item.is_published ? (
                        <>
                          <EyeOff size={15} />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye size={15} />
                          Publish
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteEvent(item)}
                      className="flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#111111] p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingId ? "Edit Event" : "Add New Event"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter event details and upload photos.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Event Title *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Enter event title"
                  className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 outline-none focus:border-[#D9A441]"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description *
                </label>

                <textarea
                  required
                  rows={5}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe this event..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#080808] px-4 py-3 leading-7 outline-none focus:border-[#D9A441]"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Event Date (Optional)
                  </label>

                  <input
  type="date"
  value={form.event_date}
  onChange={(e) =>
    setForm({ ...form, event_date: e.target.value })
  }
  onClick={(e) => {
    if ("showPicker" in HTMLInputElement.prototype) {
      e.currentTarget.showPicker();
    }
  }}
  className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-white outline-none [color-scheme:dark] focus:border-[#D9A441]"
/>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Location *
                  </label>

                  <input
                    required
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="Wegalla"
                    className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 outline-none focus:border-[#D9A441]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="block text-sm text-gray-300">
                    Event Photos (Optional)
                  </label>

                  <span className="text-xs text-gray-500">
                    {existingPhotos.length + newPhotos.length}/{MAX_PHOTOS}
                  </span>
                </div>

                {(existingPhotos.length > 0 ||
                  newPhotoPreviews.length > 0) && (
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {existingPhotos.map((photo, index) => (
                      <div
                        key={photo.url}
                        className="relative overflow-hidden rounded-xl border border-white/10"
                      >
                        <img
                          src={photo.url}
                          alt={`Existing photo ${index + 1}`}
                          className="h-32 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeExistingPhoto(index)}
                          className="absolute right-2 top-2 rounded-lg bg-black/80 p-2 text-red-400 hover:bg-red-500/20"
                          aria-label="Remove photo"
                        >
                          <X size={15} />
                        </button>

                        <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] text-white">
                          Saved
                        </span>
                      </div>
                    ))}

                    {newPhotoPreviews.map((url, index) => (
                      <div
                        key={url}
                        className="relative overflow-hidden rounded-xl border border-[#D9A441]/30"
                      >
                        <img
                          src={url}
                          alt={`New photo ${index + 1}`}
                          className="h-32 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeNewPhoto(index)}
                          className="absolute right-2 top-2 rounded-lg bg-black/80 p-2 text-red-400 hover:bg-red-500/20"
                          aria-label="Remove photo"
                        >
                          <X size={15} />
                        </button>

                        <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] text-[#D9A441]">
                          New
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {existingPhotos.length + newPhotos.length < MAX_PHOTOS && (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D9A441]/40 bg-[#D9A441]/5 px-5 py-7 text-center transition hover:bg-[#D9A441]/10">
                    <div className="mb-3 rounded-full bg-[#D9A441]/10 p-3 text-[#D9A441]">
                      <ImagePlus size={25} />
                    </div>

                    <span className="text-sm font-semibold text-[#D9A441]">
                      Upload Photos
                    </span>

                    <span className="mt-2 text-xs text-gray-500">
                      Select multiple images from your computer
                    </span>

                    <span className="mt-1 text-xs text-gray-600">
                      JPG, PNG or WebP · Maximum 50MB per photo
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handlePhotosChange}
                      className="hidden"
                    />
                  </label>
                )}

                {existingPhotos.length === 0 && newPhotos.length === 0 && (
                  <p className="mt-3 text-xs text-gray-600">
                    You can save this event without any photos.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd62] disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {editingId ? "Save Changes" : "Add Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
