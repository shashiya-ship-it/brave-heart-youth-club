
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
  Heart,
  Eye,
  EyeOff,
  CalendarDays,
  MapPin,
  Phone,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const supabase = createClient();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isExistingMember, setIsExistingMember] = useState("");
  const [volunteerInterest, setVolunteerInterest] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Calculate today's date after the component mounts.
  useEffect(() => {
    setMaxDate(new Date().toISOString().split("T")[0]);
  }, []);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!isExistingMember) {
      setError("Please select whether you are already a club member.");
      return;
    }

    if (!dateOfBirth) {
      setError("Please select your date of birth.");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedBirthDate = new Date(`${dateOfBirth}T00:00:00`);

    if (selectedBirthDate > today) {
      setError("Date of birth cannot be in the future.");
      return;
    }

    setLoading(true);

    try {
      const cleanFirstName = firstName.trim();
      const cleanLastName = lastName.trim();

      // Create Supabase account
      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: `${cleanFirstName} ${cleanLastName}`,
              first_name: cleanFirstName,
              last_name: cleanLastName,
            },
          },
        });

      if (signupError) {
        setError(signupError.message);
        setLoading(false);
        return;
      }

      if (!data.user) {
        setError("Account creation failed. Please try again.");
        setLoading(false);
        return;
      }

      // Submit membership application securely
      const { error: applicationError } = await supabase.rpc(
        "submit_membership_application",
        {
          p_first_name: cleanFirstName,
          p_last_name: cleanLastName,
          p_date_of_birth: dateOfBirth,
          p_address: address.trim(),
          p_phone_number: phoneNumber.trim(),
          p_is_existing_member: isExistingMember === "yes",
          p_volunteer_interest: volunteerInterest,
        }
      );

      if (applicationError) {
        console.error("Membership application error:", applicationError);

        setError(
          "Your account was created, but your membership application could not be saved. Please contact the club administrator before trying to register again."
        );

        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }

    setLoading(false);
  }

  const inputClass =
    "w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600";

  const fieldWrapper =
    "flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition focus-within:border-[#D9A441]";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-4 py-12 text-[#F5F1E8] sm:px-5 sm:py-16">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />

      <div className="relative w-full max-w-2xl">
        <Link
          href="/"
          className="mb-8 block text-center text-sm text-[#D9A441] transition hover:text-white"
        >
          ← Back to Website
        </Link>

        <div className="rounded-3xl border border-[#D9A441]/20 bg-[#111111] p-6 shadow-2xl shadow-black/40 sm:p-10">
          {/* Header */}
          <div className="mb-9 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10">
              <Heart size={32} className="text-[#D9A441]" />
            </div>

            <p className="mb-2 text-xs font-semibold tracking-[0.3em] text-[#D9A441]">
              BRAVE HEART YOUTH CLUB
            </p>

            <h1 className="text-3xl font-bold tracking-wide sm:text-4xl">
              Membership Application
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Create your account and apply to become a member of our
              community.
            </p>
          </div>

          {success ? (
            /* Application Success */
            <div className="space-y-6 text-center">
              <div className="rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10 p-7">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#D9A441]/30 bg-[#D9A441]/10">
                  <CheckCircle2 size={34} className="text-[#D9A441]" />
                </div>

                <h2 className="text-2xl font-bold text-[#D9A441]">
                  Application Submitted!
                </h2>

                <p className="mt-4 text-sm leading-7 text-gray-300">
                  Your account and membership application have been
                  successfully submitted.
                </p>

                <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4">
                  <p className="text-xs font-semibold tracking-widest text-yellow-400">
                    APPLICATION STATUS
                  </p>

                  <p className="mt-2 text-lg font-bold text-yellow-400">
                    PENDING APPROVAL
                  </p>

                  <p className="mt-2 text-xs leading-6 text-gray-400">
                    Your application is waiting for review by the
                    Club Admin or Creator. You can check your
                    application status through your account.
                  </p>
                </div>
              </div>

              <Link
                href="/login"
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D9A441] py-4 text-sm font-bold text-black transition hover:bg-[#edbd5c]"
              >
                Continue to Login
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            /* Membership Application Form */
            <form onSubmit={handleSignup} className="space-y-7">
              {/* Personal Information */}
              <div>
                <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-3">
                  <UserRound className="text-[#D9A441]" size={20} />
                  <h2 className="font-bold">Personal Information</h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* First Name */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      First Name *
                    </label>

                    <div className={fieldWrapper}>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter first name"
                        required
                        autoComplete="given-name"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Last Name *
                    </label>

                    <div className={fieldWrapper}>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter last name"
                        required
                        autoComplete="family-name"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Birthday */}
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Date of Birth *
                  </label>

                  <div className={fieldWrapper}>
                    <CalendarDays
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      max={maxDate || undefined}
                      required
                      className={`${inputClass} [color-scheme:dark]`}
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    Your age will be automatically calculated from
                    your birthday in My Profile.
                  </p>
                </div>

                {/* Address */}
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Address *
                  </label>

                  <div className={fieldWrapper}>
                    <MapPin
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your residential address"
                      required
                      autoComplete="street-address"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Phone Number *
                  </label>

                  <div className={fieldWrapper}>
                    <Phone
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Enter your contact number"
                      required
                      autoComplete="tel"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Membership Information */}
              <div>
                <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-3">
                  <Heart className="text-[#D9A441]" size={20} />
                  <h2 className="font-bold">Membership Information</h2>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                  <p className="mb-4 text-sm font-medium text-gray-300">
                    Are you already a member of Brave Heart Youth Club? *
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        isExistingMember === "yes"
                          ? "border-[#D9A441] bg-[#D9A441]/10"
                          : "border-white/10 bg-white/[0.02] hover:border-[#D9A441]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="existingMember"
                        value="yes"
                        checked={isExistingMember === "yes"}
                        onChange={() => setIsExistingMember("yes")}
                        required
                        className="accent-[#D9A441]"
                      />

                      <span className="text-sm font-semibold">Yes</span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        isExistingMember === "no"
                          ? "border-[#D9A441] bg-[#D9A441]/10"
                          : "border-white/10 bg-white/[0.02] hover:border-[#D9A441]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="existingMember"
                        value="no"
                        checked={isExistingMember === "no"}
                        onChange={() => setIsExistingMember("no")}
                        required
                        className="accent-[#D9A441]"
                      />

                      <span className="text-sm font-semibold">No</span>
                    </label>
                  </div>
                </div>

                {/* Volunteer */}
                <label className="mt-4 flex cursor-pointer items-start gap-4 rounded-2xl border border-white/10 bg-black/30 p-5 transition hover:border-[#D9A441]/40">
                  <input
                    type="checkbox"
                    checked={volunteerInterest}
                    onChange={(e) => setVolunteerInterest(e.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#D9A441]"
                  />

                  <span>
                    <span className="block text-sm font-semibold text-gray-200">
                      I am willing to help with community activities.
                    </span>

                    <span className="mt-2 block text-xs leading-6 text-gray-500">
                      I would like to contribute to social services,
                      community projects, youth programmes and other
                      club activities.
                    </span>
                  </span>
                </label>
              </div>

              {/* Account Information */}
              <div>
                <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-3">
                  <LockKeyhole className="text-[#D9A441]" size={20} />
                  <h2 className="font-bold">Account Information</h2>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Email Address *
                  </label>

                  <div className={fieldWrapper}>
                    <Mail
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Password *
                  </label>

                  <div className={fieldWrapper}>
                    <LockKeyhole
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 text-gray-400 transition hover:text-[#D9A441]"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Confirm Password *
                  </label>

                  <div className={fieldWrapper}>
                    <LockKeyhole
                      size={19}
                      className="shrink-0 text-[#D9A441]"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="shrink-0 text-gray-400 transition hover:text-[#D9A441]"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Approval Notice */}
              <div className="rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-4">
                <p className="text-sm font-semibold text-[#D9A441]">
                  Membership Approval
                </p>

                <p className="mt-2 text-xs leading-6 text-gray-400">
                  Your application will be reviewed by the Club Admin
                  or Creator. You will be able to check your application
                  status through your account.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D9A441] py-4 text-sm font-bold text-black transition hover:bg-[#edbd5c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <>
                    Submit Membership Application
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Login Link */}
          {!success && (
            <div className="mt-8 border-t border-white/10 pt-6 text-center">
              <p className="text-sm text-gray-400">
                Already have an account?
              </p>

              <Link
                href="/login"
                className="mt-2 inline-block text-sm font-semibold text-[#D9A441] transition hover:text-white"
              >
                Login to Your Account
              </Link>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs tracking-wide text-gray-600">
          TOGETHER WE ARE STRONGER
        </p>
      </div>
    </main>
  );
}
