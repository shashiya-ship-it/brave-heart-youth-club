"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  Users,
  UserRound,
  Heart,
  ShieldCheck,
  Loader2,
  LockKeyhole,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Camera,
  MapPin,
  CalendarDays,
  Phone,
  RefreshCw,
  Crown,
  Search,
  User,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  age: number | null;
  address: string | null;
};

type Leadership = {
  id: string;
  full_name: string;
  age: number | null;
  address: string | null;
  position: string;
  image_url: string | null;
  contact_number: string | null;
  email: string | null;
  is_published: boolean;
};

type Supporter = {
  id: string;
  full_name: string;
  position: string;
  address: string;
  contact_number: string | null;
  image_url: string | null;
  is_published: boolean;
};

const positions = [
  "President",
  "Vice President",
  "Secretary",
  "Assistant Secretary",
  "Treasurer",
  "Assistant Treasurer",
  "Committee Member",
  "Other",
];

const memberGroups = [
  {
    id: "leadership",
    icon: ShieldCheck,
    title: "Club Leadership",
    subtitle: "සමාජ නායකත්වය",
    description:
      "සමාජයේ ඉදිරි ගමනට මඟ පෙන්වන සහ වැඩසටහන් සංවිධානය කරන නායකත්ව කණ්ඩායම.",
  },
  {
    id: "active-members",
    icon: Users,
    title: "Active Members",
    subtitle: "ක්‍රියාකාරී සාමාජිකයන්",
    description:
      "Club එකේ විවිධ වැඩසටහන් සහ ක්‍රියාකාරකම් සඳහා සක්‍රීයව දායක වන සාමාජිකයන්.",
  },
  {
    id: "supporters",
    icon: Heart,
    title: "Our Supporters",
    subtitle: "අපගේ සහයෝගී පිරිස",
    description:
      "අපගේ ගමනට සහයෝගය සහ ශක්තිය ලබාදෙන සියලු දෙනා.",
  },
];

const emptyLeadershipForm = {
  full_name: "",
  age: "",
  address: "",
  contact_number: "",
  position: "President",
  custom_position: "",
  image_url: "",
};

const emptySupporterForm = {
  full_name: "",
  position: "",
  address: "",
  contact_number: "",
  image_url: "",
};

export default function MembersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checking, setChecking] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [accessMessage, setAccessMessage] = useState("");

  const [currentRole, setCurrentRole] = useState("");

  const [leadership, setLeadership] = useState<Leadership[]>([]);
  const [activeMembers, setActiveMembers] = useState<Profile[]>([]);
  const [supporters, setSupporters] = useState<Supporter[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [searchMembers, setSearchMembers] = useState("");

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    null
  );

  const [leadershipModal, setLeadershipModal] = useState(false);
  const [supporterModal, setSupporterModal] = useState(false);

  const [editingLeadership, setEditingLeadership] =
    useState<Leadership | null>(null);
  const [editingSupporter, setEditingSupporter] =
    useState<Supporter | null>(null);

  const [leadershipForm, setLeadershipForm] = useState(
    emptyLeadershipForm
  );
  const [supporterForm, setSupporterForm] = useState(
    emptySupporterForm
  );

  const [leadershipPhoto, setLeadershipPhoto] = useState<File | null>(null);
  const [supporterPhoto, setSupporterPhoto] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const isCreator = currentRole === "creator";
  const isAdmin = currentRole === "admin";
  const canManageSupporters = isCreator || isAdmin;

  const loadData = useCallback(async () => {
    setLoadingData(true);

    try {
      const [
        leadershipResult,
        membersResult,
        supportersResult,
      ] = await Promise.all([
        supabase
          .from("club_leadership")
          .select("*")
          .order("created_at", { ascending: true }),

        supabase
          .from("public_member_directory")
          .select("id, full_name, avatar_url, age, address")
          .order("full_name", { ascending: true }),

        supabase
          .from("club_supporters")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: true }),
      ]);

      if (leadershipResult.error) {
        console.error(
          "Leadership loading error:",
          leadershipResult.error
        );
      } else {
        setLeadership(
          (leadershipResult.data || []) as Leadership[]
        );
      }

      if (membersResult.error) {
        console.error("Members loading error:", membersResult.error);
      } else {
        setActiveMembers((membersResult.data || []) as Profile[]);
      }

      if (supportersResult.error) {
        console.error(
          "Supporters loading error:",
          supportersResult.error
        );
      } else {
        setSupporters((supportersResult.data || []) as Supporter[]);
      }
    } catch (error) {
      console.error("Members page loading error:", error);
    } finally {
      setLoadingData(false);
    }
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, approval_status")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError || !profile) {
        setAccessMessage(
          "Unable to verify your membership. Please try again later."
        );
        setChecking(false);
        return;
      }

      if (
        profile.approval_status !== "approved" &&
        !["admin", "creator"].includes(profile.role || "")
      ) {
        if (profile.approval_status === "rejected") {
          setAccessMessage(
            "Your membership application has been rejected. Please contact the club administration."
          );
        } else {
          setAccessMessage(
            "Your membership application is still pending. Please wait until an Admin or Creator approves your account."
          );
        }

        setChecking(false);
        return;
      }

      setCurrentRole(profile.role || "");
      setAccessGranted(true);
      setChecking(false);
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  useEffect(() => {
    if (accessGranted) {
      loadData();
    }
  }, [accessGranted, loadData]);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function selectCategory(id: string) {
    setSelectedCategory(id);
    scrollToTop();
  }

  function backToCategories() {
    setSelectedCategory(null);
    setSearchMembers("");
    scrollToTop();
  }

  // Find a member's leadership role by matching their name.
  // If no published leadership role exists, show Member.
  function getMemberRole(member: Profile) {
    const leader = leadership.find(
      (item) =>
        item.is_published === true &&
        item.full_name.trim().toLowerCase() ===
          member.full_name.trim().toLowerCase()
    );

    return leader?.position || "Member";
  }

  function openLeadershipForm(item?: Leadership) {
    setEditingLeadership(item || null);
    setLeadershipPhoto(null);

    if (item) {
      const isStandardPosition = positions.includes(item.position);

      setLeadershipForm({
        full_name: item.full_name,
        age: item.age?.toString() || "",
        address: item.address || "",
        contact_number: item.contact_number || "",
        position: isStandardPosition ? item.position : "Other",
        custom_position: isStandardPosition ? "" : item.position,
        image_url: item.image_url || "",
      });
    } else {
      setLeadershipForm(emptyLeadershipForm);
    }

    setLeadershipModal(true);
  }

  function openSupporterForm(item?: Supporter) {
    setEditingSupporter(item || null);
    setSupporterPhoto(null);

    if (item) {
      setSupporterForm({
        full_name: item.full_name,
        position: item.position || "",
        address: item.address || "",
        contact_number: item.contact_number || "",
        image_url: item.image_url || "",
      });
    } else {
      setSupporterForm(emptySupporterForm);
    }

    setSupporterModal(true);
  }

  async function uploadPhoto(
    file: File,
    folder: "leadership" | "supporters"
  ): Promise<string> {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Please select a JPG, PNG or WebP image.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image size must be less than 5MB.");
    }

    const extension = file.name.split(".").pop() || "jpg";
    const filePath = `${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("club-public")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("club-public")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function deleteStorageImage(imageUrl: string | null) {
    if (!imageUrl) return;

    try {
      const marker = "/storage/v1/object/public/club-public/";

      if (!imageUrl.includes(marker)) return;

      const filePath = imageUrl.split(marker)[1];

      if (!filePath) return;

      await supabase.storage
        .from("club-public")
        .remove([decodeURIComponent(filePath)]);
    } catch (error) {
      console.error("Image deletion error:", error);
    }
  }

  async function saveLeadership() {
    if (!isCreator) return;

    if (!leadershipForm.full_name.trim()) {
      alert("Please enter the leader's name.");
      return;
    }

    if (
      leadershipForm.age &&
      (Number(leadershipForm.age) < 1 ||
        Number(leadershipForm.age) > 120)
    ) {
      alert("Please enter a valid age.");
      return;
    }

    const finalPosition =
      leadershipForm.position === "Other"
        ? leadershipForm.custom_position.trim()
        : leadershipForm.position;

    if (!finalPosition) {
      alert("Please enter the custom position.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = leadershipForm.image_url || null;

      if (leadershipPhoto) {
        imageUrl = await uploadPhoto(leadershipPhoto, "leadership");
      }

      const payload = {
        full_name: leadershipForm.full_name.trim(),
        age: leadershipForm.age
          ? Number(leadershipForm.age)
          : null,
        address: leadershipForm.address.trim() || null,
        contact_number:
          leadershipForm.contact_number.trim() || null,
        position: finalPosition,
        image_url: imageUrl,
      };

      if (editingLeadership) {
        const { error } = await supabase
          .from("club_leadership")
          .update(payload)
          .eq("id", editingLeadership.id);

        if (error) throw error;

        if (
          leadershipPhoto &&
          editingLeadership.image_url &&
          editingLeadership.image_url !== imageUrl
        ) {
          await deleteStorageImage(editingLeadership.image_url);
        }
      } else {
        const { error } = await supabase
          .from("club_leadership")
          .insert({
            ...payload,
            is_published: true,
          });

        if (error) throw error;
      }

      setLeadershipModal(false);
      setLeadershipPhoto(null);
      await loadData();
      alert("Leadership details saved successfully.");
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Unable to save leadership details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveSupporter() {
    if (!canManageSupporters) return;

    if (
      !supporterForm.full_name.trim() ||
      !supporterForm.position.trim() ||
      !supporterForm.address.trim()
    ) {
      alert("Please fill in the name, position and address.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = supporterForm.image_url || null;

      if (supporterPhoto) {
        imageUrl = await uploadPhoto(supporterPhoto, "supporters");
      }

      const payload = {
        full_name: supporterForm.full_name.trim(),
        position: supporterForm.position.trim(),
        address: supporterForm.address.trim(),
        contact_number: supporterForm.contact_number.trim() || null,
        image_url: imageUrl,
      };

      if (editingSupporter) {
        const { error } = await supabase
          .from("club_supporters")
          .update(payload)
          .eq("id", editingSupporter.id);

        if (error) throw error;

        if (
          supporterPhoto &&
          editingSupporter.image_url &&
          editingSupporter.image_url !== imageUrl
        ) {
          await deleteStorageImage(editingSupporter.image_url);
        }
      } else {
        const { error } = await supabase
          .from("club_supporters")
          .insert({
            ...payload,
            is_published: true,
          });

        if (error) throw error;
      }

      setSupporterModal(false);
      setSupporterPhoto(null);
      await loadData();
      alert("Supporter details saved successfully.");
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Unable to save supporter details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteLeadership(item: Leadership) {
    if (!isCreator) return;

    if (!window.confirm(`Delete ${item.full_name} from Club Leadership?`)) {
      return;
    }

    setDeletingId(item.id);

    try {
      const { error } = await supabase
        .from("club_leadership")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      await deleteStorageImage(item.image_url);
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Unable to delete this leadership member.");
    } finally {
      setDeletingId("");
    }
  }

  async function deleteSupporter(item: Supporter) {
    if (!canManageSupporters) return;

    if (!window.confirm(`Delete ${item.full_name} from Our Supporters?`)) {
      return;
    }

    setDeletingId(item.id);

    try {
      const { error } = await supabase
        .from("club_supporters")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      await deleteStorageImage(item.image_url);
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Unable to delete this supporter.");
    } finally {
      setDeletingId("");
    }
  }

  const filteredMembers = activeMembers.filter((member) =>
    member.full_name
      .toLowerCase()
      .includes(searchMembers.toLowerCase())
  );

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" size={22} />
        Checking Membership...
      </main>
    );
  }

  if (!accessGranted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 py-16 text-[#F5F1E8]">
        <div className="w-full max-w-md rounded-3xl border border-[#D9A441]/20 bg-[#111111] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10">
            <LockKeyhole size={30} className="text-[#D9A441]" />
          </div>

          <h1 className="mt-7 text-2xl font-bold">
            Membership Access Required
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-400">
            {accessMessage}
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5c]"
          >
            Back to Website
          </Link>

          <p className="mt-6 text-xs text-gray-600">
            Brave Heart Youth Club Wegalla
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#080808] px-5 pb-24 pt-36 text-[#F5F1E8] sm:px-6 sm:pt-40">
        <div className="mx-auto max-w-7xl">
          {/* PAGE INTRO */}
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              The People Behind Us
            </p>

            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-6xl">
              Our <span className="text-[#D9A441]">Members</span>
            </h1>

            <p className="mt-7 text-base leading-8 text-white/60">
              අපේ Club එකේ ශක්තිය වන්නේ අපේ සාමාජිකයන්.
              එකමුතුකම, මිත්‍රත්වය සහ කැපවීම තුළින් අපේ
              ගමන ඉදිරියට ගෙන යන සියලු දෙනාට අපගේ ගෞරවය.
              Together, we are one family.
            </p>
          </div>

          {/* CATEGORY CARDS */}
          {!selectedCategory && (
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {memberGroups.map((group) => {
                const Icon = group.icon;

                return (
                  <button
                    type="button"
                    key={group.id}
                    onClick={() => selectCategory(group.id)}
                    className="group rounded-2xl border border-white/10 bg-white/[0.025] p-8 text-left transition duration-300 hover:-translate-y-2 hover:border-[#D9A441]/50 hover:bg-[#D9A441]/[0.04]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black">
                      <Icon size={27} />
                    </div>

                    <h2 className="mt-8 text-xl font-bold text-white">
                      {group.title}
                    </h2>

                    <p className="mt-2 text-sm font-medium text-[#D9A441]">
                      {group.subtitle}
                    </p>

                    <p className="mt-5 text-sm leading-7 text-white/50">
                      {group.description}
                    </p>

                    <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#D9A441]">
                      Explore Section →
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* LOADING */}
          {loadingData && (
            <div className="flex items-center justify-center gap-3 py-16 text-[#D9A441]">
              <Loader2 size={22} className="animate-spin" />
              Loading Members...
            </div>
          )}

          {!loadingData && selectedCategory && (
            <>
              {/* BACK BUTTON */}
              <div className="mt-12">
                <button
                  onClick={backToCategories}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D9A441]/30 px-5 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441]/10"
                >
                  <ArrowLeft size={17} />
                  Back to Categories
                </button>
              </div>

              {/* CLUB LEADERSHIP */}
              {selectedCategory === "leadership" && (
                <section id="leadership" className="mt-10">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D9A441]">
                        Guiding Our Journey
                      </p>
                      <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
                        Club <span className="text-[#D9A441]">Leadership</span>
                      </h2>
                      <p className="mt-3 text-sm text-white/50">
                        සමාජයේ නායකත්ව කණ්ඩායම
                      </p>
                    </div>

                    {isCreator && (
                      <button
                        onClick={() => openLeadershipForm()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5c]"
                      >
                        <Plus size={18} />
                        Add Leadership Member
                      </button>
                    )}
                  </div>

                  {leadership.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-14 text-center">
                      <Crown
                        size={38}
                        className="mx-auto text-[#D9A441]/70"
                      />
                      <h3 className="mt-5 text-lg font-bold text-white">
                        Leadership Members
                      </h3>
                      <p className="mt-2 text-sm text-white/40">
                        Leadership details will be published here.
                      </p>
                      {isCreator && (
                        <p className="mt-4 text-xs text-[#D9A441]">
                          Use Add Leadership Member to add the first member.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {leadership.map((item) => (
                        <div
                          key={item.id}
                          className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111] transition hover:border-[#D9A441]/40"
                        >
                          <div className="relative flex h-64 items-center justify-center overflow-hidden bg-[#181818]">
                            {item.image_url ? (
                              <Image
                                src={item.image_url}
                                alt={item.full_name}
                                fill
                                unoptimized
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 33vw"
                              />
                            ) : (
                              <UserRound
                                size={76}
                                className="text-[#D9A441]/40"
                              />
                            )}

                            <div className="absolute bottom-4 left-4 rounded-lg border border-[#D9A441]/30 bg-black/80 px-3 py-2 text-xs font-bold text-[#D9A441] backdrop-blur">
                              {item.position}
                            </div>
                          </div>

                          <div className="p-6">
                            <h3 className="text-xl font-bold text-white">
                              {item.full_name}
                            </h3>

                            <p className="mt-2 text-sm font-semibold text-[#D9A441]">
                              {item.position}
                            </p>

                            <div className="mt-5 space-y-3 text-sm text-white/50">
                              {item.age && (
                                <p className="flex items-center gap-3">
                                  <CalendarDays
                                    size={16}
                                    className="shrink-0 text-[#D9A441]"
                                  />
                                  Age: {item.age}
                                </p>
                              )}

                              {item.address && (
                                <p className="flex items-start gap-3">
                                  <MapPin
                                    size={16}
                                    className="mt-0.5 shrink-0 text-[#D9A441]"
                                  />
                                  <span>{item.address}</span>
                                </p>
                              )}

                              {item.contact_number && (
                                <a
                                  href={`tel:${item.contact_number}`}
                                  className="inline-flex items-center gap-2 rounded-lg bg-[#D9A441] px-4 py-2.5 text-xs font-bold text-black transition hover:bg-[#edbd5c]"
                                >
                                  <Phone size={14} />
                                  {item.contact_number}
                                </a>
                              )}
                            </div>

                            {isCreator && (
                              <div className="mt-6 flex gap-3 border-t border-white/10 pt-5">
                                <button
                                  onClick={() => openLeadershipForm(item)}
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#D9A441]/30 py-2.5 text-xs font-bold text-[#D9A441] transition hover:bg-[#D9A441]/10"
                                >
                                  <Pencil size={14} />
                                  Edit
                                </button>

                                <button
                                  onClick={() => deleteLeadership(item)}
                                  disabled={deletingId === item.id}
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/20 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {deletingId === item.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={14} />
                                  )}
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ACTIVE MEMBERS */}
              {selectedCategory === "active-members" && (
                <section id="active-members" className="mt-10">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D9A441]">
                        Our Club Family
                      </p>
                      <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
                        Active <span className="text-[#D9A441]">Members</span>
                      </h2>
                      <p className="mt-3 text-sm text-white/50">
                        අනුමත සාමාජිකයන්ගේ එකමුතුකම
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                        <Search size={17} className="text-[#D9A441]" />
                        <input
                          value={searchMembers}
                          onChange={(e) => setSearchMembers(e.target.value)}
                          placeholder="Search members..."
                          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30 sm:w-48"
                        />
                      </div>

                      <button
                        onClick={loadData}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/60 transition hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                      >
                        <RefreshCw size={15} />
                        Refresh
                      </button>
                    </div>
                  </div>

                  <div className="mt-7 flex items-center gap-3 text-sm text-white/40">
                    <Users size={17} className="text-[#D9A441]" />
                    {filteredMembers.length} Approved Members
                  </div>

                  {filteredMembers.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-14 text-center">
                      <Users
                        size={38}
                        className="mx-auto text-[#D9A441]/70"
                      />
                      <h3 className="mt-5 text-lg font-bold text-white">
                        No Members Found
                      </h3>
                      <p className="mt-2 text-sm text-white/40">
                        Approved members who are visible in the member directory will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {filteredMembers.map((member) => {
                        const role = getMemberRole(member);
                        const hasLeadershipRole = role !== "Member";

                        return (
                          <div
                            key={member.id}
                            className="rounded-2xl border border-white/10 bg-[#111111] p-5 text-center transition hover:-translate-y-1 hover:border-[#D9A441]/40"
                          >
                            <div className="relative mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#D9A441]/40 bg-[#D9A441]/10">
                              {member.avatar_url ? (
                                <Image
                                  src={member.avatar_url}
                                  alt={member.full_name}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                  sizes="96px"
                                />
                              ) : (
                                <User size={38} className="text-[#D9A441]" />
                              )}
                            </div>

                            <h3 className="mt-5 text-base font-bold text-white">
                              {member.full_name}
                            </h3>

                            <div className="mt-3 flex justify-center">
                              <span
                                className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-bold ${
                                  hasLeadershipRole
                                    ? "border-[#D9A441]/40 bg-[#D9A441]/15 text-[#D9A441]"
                                    : "border-white/10 bg-white/[0.04] text-[#B8A77F]"
                                }`}
                              >
                                {role}
                              </span>
                            </div>

                            <div className="mt-4 space-y-3 text-left text-xs text-white/50">
                              {member.age !== null && (
                                <p className="flex items-center gap-2">
                                  <CalendarDays
                                    size={15}
                                    className="shrink-0 text-[#D9A441]"
                                  />
                                  Age: {member.age}
                                </p>
                              )}

                              {member.address && (
                                <p className="flex items-start gap-2">
                                  <MapPin
                                    size={15}
                                    className="mt-0.5 shrink-0 text-[#D9A441]"
                                  />
                                  <span>{member.address}</span>
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* OUR SUPPORTERS */}
              {selectedCategory === "supporters" && (
                <section id="supporters" className="mt-10">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D9A441]">
                        With Gratitude
                      </p>
                      <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
                        Our <span className="text-[#D9A441]">Supporters</span>
                      </h2>
                      <p className="mt-3 text-sm text-white/50">
                        අපගේ ගමනට ශක්තියක් වන සහයෝගී පිරිස
                      </p>
                    </div>

                    {canManageSupporters && (
                      <button
                        onClick={() => openSupporterForm()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5c]"
                      >
                        <Plus size={18} />
                        Add Supporter
                      </button>
                    )}
                  </div>

                  {supporters.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-14 text-center">
                      <Heart
                        size={38}
                        className="mx-auto text-[#D9A441]/70"
                      />
                      <h3 className="mt-5 text-lg font-bold text-white">
                        Our Supporters
                      </h3>
                      <p className="mt-2 text-sm text-white/40">
                        Supporter details will be published here.
                      </p>
                      {canManageSupporters && (
                        <p className="mt-4 text-xs text-[#D9A441]">
                          Use Add Supporter to add the first supporter.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {supporters.map((item) => (
                        <div
                          key={item.id}
                          className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111] transition hover:border-[#D9A441]/40"
                        >
                          {item.image_url && (
                            <div className="relative h-52 overflow-hidden bg-[#181818]">
                              <Image
                                src={item.image_url}
                                alt={item.full_name}
                                fill
                                unoptimized
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 33vw"
                              />
                            </div>
                          )}

                          <div className="p-6">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                              <Heart size={21} />
                            </div>

                            <h3 className="mt-5 text-xl font-bold text-white">
                              {item.full_name}
                            </h3>

                            <p className="mt-2 text-sm font-semibold text-[#D9A441]">
                              {item.position}
                            </p>

                            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-white/50">
                              <MapPin
                                size={16}
                                className="mt-1 shrink-0 text-[#D9A441]"
                              />
                              {item.address}
                            </p>

                            {item.contact_number && (
                              <a
                                href={`tel:${item.contact_number}`}
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A441] px-4 py-2.5 text-xs font-bold text-black transition hover:bg-[#edbd5c]"
                              >
                                <Phone size={14} />
                                Contact Supporter
                              </a>
                            )}

                            {canManageSupporters && (
                              <div className="mt-6 flex gap-3 border-t border-white/10 pt-5">
                                <button
                                  onClick={() => openSupporterForm(item)}
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#D9A441]/30 py-2.5 text-xs font-bold text-[#D9A441] transition hover:bg-[#D9A441]/10"
                                >
                                  <Pencil size={14} />
                                  Edit
                                </button>

                                <button
                                  onClick={() => deleteSupporter(item)}
                                  disabled={deletingId === item.id}
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/20 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {deletingId === item.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={14} />
                                  )}
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* BOTTOM CTA */}
              <div className="mt-20 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-10 text-center sm:p-14">
                <UserRound
                  size={42}
                  className="mx-auto text-[#D9A441]"
                />

                <h2 className="mt-6 text-3xl font-bold text-white">
                  One Club. One Family.
                </h2>

                <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/60">
                  අපි හැමෝම එකම අරමුණක් වෙනුවෙන් එකට එකතු වෙමු.
                  එකමුතුකම, මිත්‍රත්වය සහ කැපවීම තුළින් අපේ ගමන
                  ඉදිරියට ගෙන යමු.
                </p>

                <button
                  onClick={backToCategories}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl border border-[#D9A441]/30 px-5 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441]/10"
                >
                  <ArrowLeft size={16} />
                  Explore Other Categories
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />

      {/* LEADERSHIP FORM */}
      {leadershipModal && isCreator && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-[#D9A441]/20 bg-[#111111] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingLeadership
                    ? "Edit Leadership Member"
                    : "Add Leadership Member"}
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  Creator Management
                </p>
              </div>

              <button
                onClick={() => setLeadershipModal(false)}
                className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Full Name *
                </label>
                <input
                  value={leadershipForm.full_name}
                  onChange={(e) =>
                    setLeadershipForm({
                      ...leadershipForm,
                      full_name: e.target.value,
                    })
                  }
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-[#D9A441]"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-white/60">
                    Age
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={leadershipForm.age}
                    onChange={(e) =>
                      setLeadershipForm({
                        ...leadershipForm,
                        age: e.target.value,
                      })
                    }
                    placeholder="Age"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-white/60">
                    Position *
                  </label>
                  <select
                    value={leadershipForm.position}
                    onChange={(e) =>
                      setLeadershipForm({
                        ...leadershipForm,
                        position: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#181818] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                  >
                    {positions.map((position) => (
                      <option key={position} value={position}>
                        {position}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {leadershipForm.position === "Other" && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-white/60">
                    Custom Position *
                  </label>
                  <input
                    value={leadershipForm.custom_position}
                    onChange={(e) =>
                      setLeadershipForm({
                        ...leadershipForm,
                        custom_position: e.target.value,
                      })
                    }
                    placeholder="Enter custom position"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Address
                </label>
                <textarea
                  rows={3}
                  value={leadershipForm.address}
                  onChange={(e) =>
                    setLeadershipForm({
                      ...leadershipForm,
                      address: e.target.value,
                    })
                  }
                  placeholder="Enter address"
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              {/* LEADERSHIP CONTACT NUMBER */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Contact Number (Optional)
                </label>
                <input
                  type="tel"
                  value={leadershipForm.contact_number}
                  onChange={(e) =>
                    setLeadershipForm({
                      ...leadershipForm,
                      contact_number: e.target.value,
                    })
                  }
                  placeholder="Enter contact number"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Profile Picture
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/20 bg-black/20 p-4 transition hover:border-[#D9A441]/50">
                  <Camera className="text-[#D9A441]" size={22} />
                  <span className="text-sm text-white/60">
                    {leadershipPhoto?.name ||
                      (leadershipForm.image_url
                        ? "Current photo saved. Select to replace."
                        : "Choose image (JPG, PNG, WebP - Max 5MB)")}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      setLeadershipPhoto(e.target.files?.[0] || null)
                    }
                  />
                </label>
              </div>

              <button
                onClick={saveLeadership}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] py-3.5 text-sm font-bold text-black transition hover:bg-[#edbd5c] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Leadership Details"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUPPORTER FORM */}
      {supporterModal && canManageSupporters && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-[#D9A441]/20 bg-[#111111] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingSupporter ? "Edit Supporter" : "Add Supporter"}
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  Admin / Creator Management
                </p>
              </div>

              <button
                onClick={() => setSupporterModal(false)}
                className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Name *
                </label>
                <input
                  value={supporterForm.full_name}
                  onChange={(e) =>
                    setSupporterForm({
                      ...supporterForm,
                      full_name: e.target.value,
                    })
                  }
                  placeholder="Enter supporter name"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Position / Role *
                </label>
                <input
                  value={supporterForm.position}
                  onChange={(e) =>
                    setSupporterForm({
                      ...supporterForm,
                      position: e.target.value,
                    })
                  }
                  placeholder="Enter position or role"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Address *
                </label>
                <textarea
                  rows={3}
                  value={supporterForm.address}
                  onChange={(e) =>
                    setSupporterForm({
                      ...supporterForm,
                      address: e.target.value,
                    })
                  }
                  placeholder="Enter address"
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Contact Number (Optional)
                </label>
                <input
                  type="tel"
                  value={supporterForm.contact_number}
                  onChange={(e) =>
                    setSupporterForm({
                      ...supporterForm,
                      contact_number: e.target.value,
                    })
                  }
                  placeholder="Enter contact number"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-white/60">
                  Photo (Optional)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/20 bg-black/20 p-4 transition hover:border-[#D9A441]/50">
                  <Camera className="text-[#D9A441]" size={22} />
                  <span className="text-sm text-white/60">
                    {supporterPhoto?.name ||
                      (supporterForm.image_url
                        ? "Current photo saved. Select to replace."
                        : "Choose image (JPG, PNG, WebP - Max 5MB)")}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      setSupporterPhoto(e.target.files?.[0] || null)
                    }
                  />
                </label>
              </div>

              <button
                onClick={saveSupporter}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] py-3.5 text-sm font-bold text-black transition hover:bg-[#edbd5c] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Supporter Details"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}