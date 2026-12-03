
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Shield,
  Eye,
  EyeOff,
  Crown,
  UserCog,
  CalendarDays,
  MapPin,
  Phone,
  HeartHandshake,
  UserRoundCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Member = {
  id: string;
  full_name: string;
  email: string | null;
  role: string;
  approval_status: string;
  created_at: string;
  show_on_members: boolean;
  first_name: string | null;
  last_name: string | null;
  date_of_birth: string | null;
  address: string | null;
  phone_number: string | null;
  is_existing_member: boolean | null;
  volunteer_interest: boolean;
  application_submitted_at: string | null;
};

function calculateAge(dateOfBirth: string | null) {
  if (!dateOfBirth) return "Not provided";

  const today = new Date();
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);

  if (Number.isNaN(birthDate.getTime())) return "Not provided";

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? `${age} years` : "Invalid date";
}

function formatDate(date: string | null) {
  if (!date) return "Not provided";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

export default function MembersPage() {
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [currentRole, setCurrentRole] = useState("");

  const isCreator = currentRole === "creator";

  async function loadMembers() {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("shop_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    const { data: myProfile, error: myProfileError } = await supabase
      .from("profiles")
      .select("role, approval_status")
      .eq("id", user.id)
      .single();

    if (myProfileError || !myProfile) {
      setError(myProfileError?.message || "Unable to verify admin role.");
      setLoading(false);
      return;
    }

    if (
      myProfile.role !== "admin" &&
      myProfile.role !== "creator"
    ) {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    setCurrentRole(myProfile.role);

    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select(`
        id,
        full_name,
        email,
        role,
        approval_status,
        created_at,
        show_on_members,
        first_name,
        last_name,
        date_of_birth,
        address,
        phone_number,
        is_existing_member,
        volunteer_interest,
        application_submitted_at
      `)
      .in("role", ["member", "admin", "creator"])
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setMembers(
        (data || []).map((member) => ({
          ...member,
          show_on_members: member.show_on_members ?? true,
          volunteer_interest: member.volunteer_interest ?? false,
        })) as Member[]
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMembers();
  }, []);

  async function updateApproval(
    member: Member,
    status: "approved" | "rejected"
  ) {
    const actionText =
      status === "approved" ? "verify" : "reject";

    if (
      !window.confirm(
        `Are you sure you want to ${actionText} ${member.full_name}'s membership application?`
      )
    ) {
      return;
    }

    setActionId(member.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ approval_status: status })
      .eq("id", member.id)
      .eq("role", "member");

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(
        status === "approved"
          ? `${member.full_name} has been verified successfully. The member can now appear in the Active Members section.`
          : `${member.full_name}'s membership application has been rejected.`
      );

      await loadMembers();
    }

    setActionId(null);
  }

  async function toggleMemberVisibility(member: Member) {
    const nextValue = !member.show_on_members;

    setActionId(member.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ show_on_members: nextValue })
      .eq("id", member.id)
      .eq("role", "member");

    if (updateError) {
      setError(updateError.message);
    } else {
      setMembers((previous) =>
        previous.map((item) =>
          item.id === member.id
            ? { ...item, show_on_members: nextValue }
            : item
        )
      );

      setMessage(
        nextValue
          ? `${member.full_name} is now visible on the Members page.`
          : `${member.full_name} is now hidden from the Members page.`
      );
    }

    setActionId(null);
  }

  async function changeMemberRole(
    member: Member,
    makeAdmin: boolean
  ) {
    if (!isCreator) {
      setError("Only the Creator can change member roles.");
      return;
    }

    const actionText = makeAdmin
      ? "promote to Admin"
      : "demote to Member";

    if (
      !window.confirm(
        `Are you sure you want to ${actionText}: ${member.full_name}?`
      )
    ) {
      return;
    }

    setActionId(member.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: rpcError } = await supabase.rpc(
      "creator_set_member_admin",
      {
        target_user_id: member.id,
        make_admin: makeAdmin,
      }
    );

    if (rpcError) {
      setError(rpcError.message);
    } else {
      setMessage(
        makeAdmin
          ? `${member.full_name} has been promoted to Admin.`
          : `${member.full_name} has been changed back to Member.`
      );

      await loadMembers();
    }

    setActionId(null);
  }

  // Update Admin / Creator WhatsApp Phone Number
  async function updatePhoneNumber(member: Member) {
    const newPhone = window.prompt(
      `Enter WhatsApp phone number for ${member.full_name}:`,
      member.phone_number || ""
    );

    if (newPhone === null) return;

    const cleanedPhone = newPhone.trim();

    if (
      cleanedPhone &&
      !/^[+0-9\s()-]{7,20}$/.test(cleanedPhone)
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (
      !window.confirm(
        `Save this WhatsApp phone number for ${member.full_name}?`
      )
    ) {
      return;
    }

    setActionId(member.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        phone_number: cleanedPhone || null,
      })
      .eq("id", member.id)
      .in("role", ["admin", "creator"]);

    if (updateError) {
      setError(
        `Phone number update failed: ${updateError.message}`
      );
    } else {
      setMembers((previous) =>
        previous.map((item) =>
          item.id === member.id
            ? {
                ...item,
                phone_number: cleanedPhone || null,
              }
            : item
        )
      );

      setMessage(
        `WhatsApp phone number for ${member.full_name} updated successfully.`
      );
    }

    setActionId(null);
  }

  const pending = members.filter(
    (member) =>
      member.role === "member" &&
      member.approval_status === "pending"
  );

  const approved = members.filter(
    (member) =>
      member.role === "member" &&
      member.approval_status === "approved"
  );

  const rejected = members.filter(
    (member) =>
      member.role === "member" &&
      member.approval_status === "rejected"
  );

  const admins = members.filter(
    (member) => member.role === "admin"
  );

  const filteredMembers =
    filter === "pending"
      ? pending
      : filter === "approved"
        ? approved
        : filter === "rejected"
          ? rejected
          : filter === "admins"
            ? admins
            : members;

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Loading Members...
      </section>
    );
  }

  return (
    <section className="w-full p-6 text-[#F5F1E8] sm:p-10">
      {/* Header */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            Members Management
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Review applications, verify members and manage member visibility.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2">
            {isCreator ? (
              <Crown size={14} className="text-[#D9A441]" />
            ) : (
              <ShieldCheck size={14} className="text-[#D9A441]" />
            )}

            <span className="text-xs font-semibold text-[#D9A441]">
              {isCreator ? "Creator Access" : "Admin Access"}
            </span>
          </div>
        </div>

        <button
          onClick={loadMembers}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#111111] p-6">
          <Users className="mb-5 text-[#D9A441]" size={25} />
          <p className="text-sm text-gray-400">Total Accounts</p>
          <p className="mt-2 text-3xl font-bold">{members.length}</p>
        </div>

        <div className="rounded-2xl border border-yellow-500/20 bg-[#111111] p-6">
          <Clock className="mb-5 text-yellow-400" size={25} />
          <p className="text-sm text-gray-400">Pending Applications</p>
          <p className="mt-2 text-3xl font-bold">{pending.length}</p>
        </div>

        <div className="rounded-2xl border border-green-500/20 bg-[#111111] p-6">
          <CheckCircle2 className="mb-5 text-green-400" size={25} />
          <p className="text-sm text-gray-400">Verified Members</p>
          <p className="mt-2 text-3xl font-bold">{approved.length}</p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-6">
          <Shield className="mb-5 text-[#D9A441]" size={25} />
          <p className="text-sm text-gray-400">Administrators</p>
          <p className="mt-2 text-3xl font-bold">{admins.length}</p>
        </div>
      </div>

      {/* Members Table */}
      <section className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
        <div className="border-b border-white/10 p-6">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-[#D9A441]" size={22} />
            <div>
              <h3 className="font-semibold">
                Membership Applications & Accounts
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Review applicant details and verify membership before adding members to the public directory.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Accounts" },
              { id: "pending", label: `Pending (${pending.length})` },
              { id: "approved", label: "Verified Members" },
              { id: "rejected", label: "Rejected" },
              { id: "admins", label: "Admins" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  filter === item.id
                    ? "bg-[#D9A441] text-black"
                    : "border border-white/10 text-gray-400 hover:border-[#D9A441] hover:text-[#D9A441]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <Users size={42} className="mx-auto mb-4 text-[#D9A441]" />
            <h3 className="text-lg font-semibold">No Members Found</h3>
            <p className="mt-2 text-sm text-gray-500">
              There are no accounts in this category yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] text-left text-sm">
              <thead className="bg-white/[0.03] text-xs text-gray-500">
                <tr>
                  <th className="p-5">APPLICANT / MEMBER</th>
                  <th className="p-5">APPLICATION DETAILS</th>
                  <th className="p-5">REGISTERED</th>
                  <th className="p-5">STATUS</th>
                  <th className="p-5">DIRECTORY</th>
                  <th className="p-5">ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => {
                  const isBusy = actionId === member.id;
                  const isMember = member.role === "member";
                  const isPending =
                    isMember && member.approval_status === "pending";

                  const canManageVisibility =
                    isMember && member.approval_status === "approved";

                  return (
                    <tr
                      key={member.id}
                      className="border-t border-white/10 align-top transition hover:bg-white/[0.02]"
                    >
                      {/* Member */}
                      <td className="p-5">
                        <p className="font-semibold text-white">
                          {member.full_name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {member.email || "No email"}
                        </p>

                        {isPending && (
                          <span className="mt-3 inline-flex rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-yellow-400">
                            New Application
                          </span>
                        )}
                      </td>

                      {/* Application Details */}
                      <td className="p-5">
                        {isMember ? (
                          <div className="max-w-[330px] space-y-3 text-xs">
                            <div>
                              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                                Personal Information
                              </p>

                              <p className="text-gray-300">
                                Name: {member.first_name || "—"}{" "}
                                {member.last_name || ""}
                              </p>

                              <p className="mt-1 flex items-center gap-2 text-gray-400">
                                <CalendarDays size={13} />
                                DOB: {formatDate(member.date_of_birth)}
                                <span className="text-[#D9A441]">
                                  ({calculateAge(member.date_of_birth)})
                                </span>
                              </p>
                            </div>

                            <div>
                              <p className="flex items-start gap-2 text-gray-400">
                                <MapPin size={13} className="mt-0.5 shrink-0" />
                                <span>
                                  {member.address || "Address not provided"}
                                </span>
                              </p>

                              <p className="mt-2 flex items-center gap-2 text-gray-400">
                                <Phone size={13} />
                                {member.phone_number || "Phone not provided"}
                              </p>
                            </div>

                            <div className="border-t border-white/10 pt-3">
                              <p className="text-gray-400">
                                Already a club member?
                                <span className="ml-2 font-semibold text-white">
                                  {member.is_existing_member === null
                                    ? "Not provided"
                                    : member.is_existing_member
                                      ? "Yes"
                                      : "No"}
                                </span>
                              </p>

                              <p className="mt-2 flex items-center gap-2 text-gray-400">
                                <HeartHandshake
                                  size={14}
                                  className="text-[#D9A441]"
                                />
                                Willing to help with community work?
                                <span
                                  className={
                                    member.volunteer_interest
                                      ? "font-semibold text-green-400"
                                      : "font-semibold text-gray-500"
                                  }
                                >
                                  {member.volunteer_interest ? "Yes" : "No"}
                                </span>
                              </p>
                            </div>

                            {member.application_submitted_at && (
                              <p className="text-[10px] text-gray-600">
                                Applied:{" "}
                                {formatDate(member.application_submitted_at)}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3 text-xs">
                            <p className="text-gray-400">
                              {member.role === "creator"
                                ? "Creator account"
                                : "Administrator account"}
                            </p>

                            <p className="flex items-center gap-2 text-gray-400">
                              <Phone size={13} />
                              {member.phone_number || "Phone not provided"}
                            </p>
                          </div>
                        )}
                      </td>

                      {/* Registered */}
                      <td className="p-5 text-gray-400">
                        {formatDate(member.created_at)}
                      </td>

                      {/* Status */}
                      <td className="p-5">
                        {isMember ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              member.approval_status === "approved"
                                ? "bg-green-500/10 text-green-400"
                                : member.approval_status === "rejected"
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-yellow-500/10 text-yellow-400"
                            }`}
                          >
                            {member.approval_status === "approved"
                              ? "Verified"
                              : member.approval_status}
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#D9A441]/10 px-3 py-1 text-xs font-semibold text-[#D9A441]">
                            {member.role === "creator"
                              ? "Creator"
                              : "Administrator"}
                          </span>
                        )}
                      </td>

                      {/* Directory */}
                      <td className="p-5">
                        {canManageVisibility ? (
                          <button
                            onClick={() => toggleMemberVisibility(member)}
                            disabled={isBusy}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              member.show_on_members
                                ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                                : "bg-gray-500/10 text-gray-400 hover:bg-gray-500/20"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : member.show_on_members ? (
                              <Eye size={14} />
                            ) : (
                              <EyeOff size={14} />
                            )}

                            {member.show_on_members ? "Visible" : "Hidden"}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-600">
                            {isMember ? "Not applicable" : "Admin account"}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-5">
                        <div className="flex min-w-[175px] flex-col items-start gap-2">

                          {/* Admin / Creator Phone Number */}
                          {(member.role === "admin" ||
                            member.role === "creator") && (
                            <button
                              onClick={() => updatePhoneNumber(member)}
                              disabled={isBusy}
                              className="flex items-center gap-2 rounded-lg border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : (
                                <Phone size={14} />
                              )}

                              {member.phone_number
                                ? "Update Phone"
                                : "Add Phone"}
                            </button>
                          )}

                          {/* Member Actions */}
                          {isMember && (
                            <>
                              {member.approval_status !== "approved" && (
                                <button
                                  onClick={() =>
                                    updateApproval(member, "approved")
                                  }
                                  disabled={isBusy}
                                  className="flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-2 text-xs font-semibold text-green-400 transition hover:bg-green-500 hover:text-white disabled:opacity-50"
                                >
                                  {isBusy ? (
                                    <Loader2
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <UserRoundCheck size={14} />
                                  )}
                                  Verify Member
                                </button>
                              )}

                              {member.approval_status !== "rejected" && (
                                <button
                                  onClick={() =>
                                    updateApproval(member, "rejected")
                                  }
                                  disabled={isBusy}
                                  className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                                >
                                  <XCircle size={14} />
                                  Reject
                                </button>
                              )}

                              {isCreator &&
                                member.approval_status === "approved" && (
                                  <button
                                    onClick={() =>
                                      changeMemberRole(member, true)
                                    }
                                    disabled={isBusy}
                                    className="flex items-center gap-2 rounded-lg bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black disabled:opacity-50"
                                  >
                                    {isBusy ? (
                                      <Loader2
                                        size={14}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <UserCog size={14} />
                                    )}
                                    Promote to Admin
                                  </button>
                                )}
                            </>
                          )}

                          {/* Admin Actions */}
                          {member.role === "admin" && (
                            <>
                              <span className="flex items-center gap-1 rounded-lg bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                                <ShieldCheck size={14} />
                                Admin
                              </span>

                              {isCreator && (
                                <button
                                  onClick={() =>
                                    changeMemberRole(member, false)
                                  }
                                  disabled={isBusy}
                                  className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                                >
                                  {isBusy ? (
                                    <Loader2
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <UserCog size={14} />
                                  )}
                                  Demote to Member
                                </button>
                              )}
                            </>
                          )}

                          {/* Creator Label */}
                          {member.role === "creator" && (
                            <span className="flex items-center gap-1 rounded-lg bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                              <Crown size={14} />
                              Creator
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Permissions */}
      <div className="mt-6 rounded-xl border border-[#D9A441]/15 bg-[#D9A441]/5 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-[#D9A441]"
            size={19}
          />

          <div>
            <h4 className="text-sm font-semibold text-[#D9A441]">
              Membership Verification & Role Permissions
            </h4>

            <p className="mt-2 text-xs leading-6 text-gray-400">
              Admins and the Creator can verify or reject membership
              applications. Only verified and visible members should appear
              in the public Active Members directory. Only the Creator can
              promote members to Admin or demote Admins back to Members.
              Admin and Creator WhatsApp contact numbers can be managed
              from this section.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
