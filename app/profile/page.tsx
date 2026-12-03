
"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  Clock,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Camera,
  MapPin,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  role: string | null;
  approval_status: string | null;
  avatar_url: string | null;
  age: number | null;
  date_of_birth: string | null;
  address: string | null;
  created_at: string | null;
};

function calculateAge(dateOfBirth: string | null) {
  if (!dateOfBirth) return null;

  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();

  if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
    return null;
  }

  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

  if (birthdayNotReached) age--;

  return age;
}

function formatBirthday(dateOfBirth: string | null) {
  if (!dateOfBirth) return "Not provided";

  const date = new Date(`${dateOfBirth}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    const { data, error: profileError } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, role, approval_status, avatar_url, age, date_of_birth, address, created_at"
      )
      .eq("id", user.id)
      .single();

    if (profileError || !data) {
      setError(profileError?.message || "Unable to load profile.");
      setLoading(false);
      return;
    }

    setProfile(data as Profile);
    setFullName(data.full_name || "");
    setAddress(data.address || "");
    setLoading(false);
  }

  async function handleSave() {
    if (!profile) return;

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (address.trim().length > 500) {
      setError("Address must be less than 500 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        address: address.trim() || null,
      })
      .eq("id", profile.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setProfile({
      ...profile,
      full_name: fullName.trim(),
      address: address.trim() || null,
    });

    setSuccess("Your profile has been updated successfully.");
    setSaving(false);
    router.refresh();
  }

  async function handleAvatarUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file || !profile) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setUploading(true);

    const supabase = createClient();

    const fileExt = file.name.split(".").pop() || "jpg";
    const filePath = `${profile.id}/avatar-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      event.target.value = "";
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", profile.id);

    if (updateError) {
      setError(updateError.message);
      setUploading(false);
      event.target.value = "";
      return;
    }

    setProfile({
      ...profile,
      avatar_url: publicUrl,
    });

    setSuccess("Profile picture updated successfully.");
    setUploading(false);
    event.target.value = "";
  }

  const isAdmin =
    profile?.role === "admin" || profile?.role === "creator";

  const isApproved = profile?.approval_status === "approved";

  const statusText = isAdmin
    ? "Administrator"
    : isApproved
      ? "Approved Member"
      : "Pending Approval";

  const statusColor = isApproved
    ? "text-green-400"
    : "text-yellow-400";

  const calculatedAge = calculateAge(profile?.date_of_birth || null);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={38} className="animate-spin" />
          <p className="text-sm text-gray-400">Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111111] p-8 text-center">
          <AlertCircle size={40} className="mx-auto text-red-400" />
          <h1 className="mt-4 text-xl font-bold text-white">
            Profile Not Available
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            {error || "Unable to load your profile."}
          </p>
          <button
            onClick={loadProfile}
            className="mt-6 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] px-5 pb-20 pt-10 text-[#F5F1E8] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
        >
          <ArrowLeft size={17} />
          Back to Website
        </Link>

        <div className="mb-10">
          <p className="text-xs font-bold tracking-[0.3em] text-[#D9A441]">
            MEMBER AREA
          </p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Manage your personal information and membership details.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
          {/* Profile Card */}
          <section className="h-fit rounded-2xl border border-white/10 bg-[#111111] p-7">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-2 border-[#D9A441] bg-[#1A1A1A]">
                  {profile.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt="Profile Picture"
                      width={128}
                      height={128}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={55} className="text-[#D9A441]" />
                  )}
                </div>

                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#111111] bg-[#D9A441] text-black transition hover:bg-[#EDC36C]"
                  title="Change profile picture"
                >
                  {uploading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Camera size={18} />
                  )}
                </label>

                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </div>

              <h2 className="mt-5 text-xl font-bold text-white">
                {profile.full_name}
              </h2>

              <p className="mt-2 max-w-full break-all text-xs text-gray-500">
                {profile.email}
              </p>

              <div className="mt-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                {isApproved ? (
                  <CheckCircle2 size={15} className="text-green-400" />
                ) : (
                  <Clock size={15} className="text-yellow-400" />
                )}
                <span className={`text-xs font-semibold ${statusColor}`}>
                  {statusText}
                </span>
              </div>

              <p className="mt-4 text-[11px] text-gray-600">
                JPG, PNG or WEBP · Maximum 5MB
              </p>
            </div>

            <div className="mt-7 border-t border-white/10 pt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Account Type</span>
                <span className="text-xs font-semibold capitalize text-[#D9A441]">
                  {profile.role || "Member"}
                </span>
              </div>

              {profile.created_at && (
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">Joined Date</span>
                  <span className="text-xs text-gray-300">
                    {new Date(profile.created_at).toLocaleDateString(
                      "en-GB",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Profile Details */}
          <section className="rounded-2xl border border-white/10 bg-[#111111] p-6 sm:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-white">
                Personal Information
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Update your profile information below.
              </p>
            </div>

            {success && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Full Name
                </label>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A441]"
                  />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-white/10 bg-[#080808] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/70"
                  />
                </div>
              </div>

              {/* Automatically Calculated Age */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Age
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A441]"
                  />
                  <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-4 pl-12 pr-4 text-sm text-gray-300">
                    {calculatedAge !== null
                      ? `${calculatedAge} years old`
                      : "Birthday not available"}
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Age is automatically calculated from your date of birth.
                </p>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Date of Birth
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A441]"
                  />
                  <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-4 pl-12 pr-4 text-sm text-gray-300">
                    {formatBirthday(profile.date_of_birth)}
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Your date of birth is provided during registration and cannot be changed here.
                </p>
              </div>

              {/* Address */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Address
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-4 top-4 text-[#D9A441]"
                  />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    rows={3}
                    maxLength={500}
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#080808] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]/70"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-600">
                  {address.length}/500 characters
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="email"
                    value={profile.email || ""}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] py-4 pl-12 pr-4 text-sm text-gray-500 outline-none"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-600">
                  Email address cannot be changed here.
                </p>
              </div>

              {/* Membership Status */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Membership Status
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080808] px-4 py-4">
                  <ShieldCheck size={19} className={statusColor} />
                  <span className={`text-sm font-medium ${statusColor}`}>
                    {statusText}
                  </span>
                </div>
              </div>

              {/* Save Button */}
              <div className="border-t border-white/10 pt-6">
                <button
                  onClick={handleSave}
                  disabled={saving || !fullName.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-4 text-sm font-bold text-black transition hover:bg-[#EDC36C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Quick Links */}
        <section className="mt-7 grid gap-4 sm:grid-cols-2">
          <Link
            href="/members"
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111111] p-5 transition hover:border-[#D9A441]/40"
          >
            <div>
              <p className="font-semibold text-white transition group-hover:text-[#D9A441]">
                My Account
              </p>
              <p className="mt-1 text-xs text-gray-500">
                View your member area
              </p>
            </div>
            <ArrowLeft size={18} className="rotate-180 text-[#D9A441]" />
          </Link>

          <Link
            href="/messages"
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111111] p-5 transition hover:border-[#D9A441]/40"
          >
            <div>
              <p className="font-semibold text-white transition group-hover:text-[#D9A441]">
                Members Chat
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Connect with club members
              </p>
            </div>
            <ArrowLeft size={18} className="rotate-180 text-[#D9A441]" />
          </Link>
        </section>
      </div>
    </main>
  );
}
