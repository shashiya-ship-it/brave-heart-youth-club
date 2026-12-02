
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Mail,
  Phone,
  UserRound,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Loader2,
  RefreshCw,
  Contact,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type LeadershipContact = {
  id: string;
  full_name: string;
  position: string;
  contact_number: string;
  display_order: number;
  is_visible: boolean;
  created_at: string;
};

export default function AdminContactPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [contacts, setContacts] = useState<LeadershipContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingContact, setSavingContact] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    position: "",
    contact_number: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const [settingsResult, contactsResult] = await Promise.all([
      supabase
        .from("club_contact_settings")
        .select("email")
        .eq("id", 1)
        .maybeSingle(),

      supabase
        .from("club_leadership_contacts")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

    if (settingsResult.error) {
      setError(settingsResult.error.message);
    } else {
      const currentEmail = settingsResult.data?.email || "";
      setEmail(currentEmail);
      setSavedEmail(currentEmail);
    }

    if (contactsResult.error) {
      setError((previous) =>
        previous
          ? `${previous} | ${contactsResult.error.message}`
          : contactsResult.error.message
      );
    } else {
      setContacts((contactsResult.data || []) as LeadershipContact[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingEmail(true);
    setMessage("");
    setError("");

    const { error: saveError } = await supabase
      .from("club_contact_settings")
      .upsert({
        id: 1,
        email: email.trim() || null,
        updated_at: new Date().toISOString(),
      });

    if (saveError) {
      setError(saveError.message);
    } else {
      setSavedEmail(email.trim());
      setMessage("Club email updated successfully.");
    }

    setSavingEmail(false);
  };

  const resetForm = () => {
    setForm({
      full_name: "",
      position: "",
      contact_number: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (contact: LeadershipContact) => {
    setForm({
      full_name: contact.full_name,
      position: contact.position,
      contact_number: contact.contact_number,
    });
    setEditingId(contact.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const saveContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !form.full_name.trim() ||
      !form.position.trim() ||
      !form.contact_number.trim()
    ) {
      setError("Please complete all contact details.");
      return;
    }

    setSavingContact(true);
    setMessage("");
    setError("");

    const contactData = {
      full_name: form.full_name.trim(),
      position: form.position.trim(),
      contact_number: form.contact_number.trim(),
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("club_leadership_contacts")
          .update(contactData)
          .eq("id", editingId)
      : await supabase
          .from("club_leadership_contacts")
          .insert({
            ...contactData,
            display_order: contacts.length + 1,
            is_visible: true,
          });

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage(
        editingId
          ? "Leadership contact updated successfully."
          : "New leadership contact added successfully."
      );
      resetForm();
      await loadData();
    }

    setSavingContact(false);
  };

  const toggleVisibility = async (contact: LeadershipContact) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("club_leadership_contacts")
      .update({
        is_visible: !contact.is_visible,
        updated_at: new Date().toISOString(),
      })
      .eq("id", contact.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(
        contact.is_visible
          ? "Contact hidden from the website."
          : "Contact is now visible on the website."
      );
      await loadData();
    }
  };

  const deleteContact = async (contact: LeadershipContact) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${contact.full_name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("club_leadership_contacts")
      .delete()
      .eq("id", contact.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMessage("Leadership contact deleted successfully.");
      await loadData();
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] p-5 text-[#F5F1E8] sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D9A441]">
            Website Management
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Contact <span className="text-[#D9A441]">Settings</span>
          </h1>

          <p className="mt-3 text-sm leading-7 text-white/50">
            Manage the club email address and leadership contact details
            displayed on the Contact Us page.
          </p>
        </div>

        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* EMAIL SETTINGS */}
        <section className="mb-10 rounded-2xl border border-white/10 bg-[#111111] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
              <Mail size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold">Club Email Address</h2>
              <p className="mt-1 text-sm text-white/40">
                Email displayed on the public Contact Us page.
              </p>
            </div>
          </div>

          <form
            onSubmit={saveEmail}
            className="flex flex-col gap-4 sm:flex-row"
          >
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter club email address"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D9A441]"
            />

            <button
              type="submit"
              disabled={savingEmail || email.trim() === savedEmail}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-4 text-sm font-bold text-black transition hover:bg-[#F5D17A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {savingEmail ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              Save Email
            </button>
          </form>
        </section>

        {/* LEADERSHIP CONTACTS */}
        <section className="rounded-2xl border border-white/10 bg-[#111111] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                <Contact size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold">Leadership Contacts</h2>
                <p className="mt-1 text-sm text-white/40">
                  Manage names, positions and phone numbers.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(true);
                setError("");
                setMessage("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#F5D17A]"
            >
              <Plus size={18} />
              Add Contact
            </button>
          </div>

          {/* ADD / EDIT FORM */}
          {showForm && (
            <form
              onSubmit={saveContact}
              className="mt-8 rounded-2xl border border-[#D9A441]/20 bg-black/30 p-5 sm:p-6"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#D9A441]">
                  {editingId ? "Edit Leadership Contact" : "Add New Contact"}
                </h3>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Full Name
                  </label>
                  <input
                    required
                    value={form.full_name}
                    onChange={(event) =>
                      setForm({ ...form, full_name: event.target.value })
                    }
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Position / Role
                  </label>
                  <input
                    required
                    value={form.position}
                    onChange={(event) =>
                      setForm({ ...form, position: event.target.value })
                    }
                    placeholder="e.g. President, Secretary"
                    className="w-full rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-white/70">
                    Contact Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.contact_number}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        contact_number: event.target.value,
                      })
                    }
                    placeholder="e.g. 07XXXXXXXX"
                    className="w-full rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white/60 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingContact}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-black transition hover:bg-[#F5D17A] disabled:opacity-50"
                >
                  {savingContact ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {editingId ? "Update Contact" : "Add Contact"}
                </button>
              </div>
            </form>
          )}

          {/* CONTACT LIST */}
          <div className="mt-8">
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-white/40">
                <Loader2 size={20} className="animate-spin text-[#D9A441]" />
                Loading contacts...
              </div>
            ) : contacts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center">
                <UserRound
                  size={35}
                  className="mx-auto text-white/20"
                />
                <h3 className="mt-4 font-semibold text-white">
                  No Leadership Contacts Yet
                </h3>
                <p className="mt-2 text-sm text-white/40">
                  Add your first club leadership contact.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-2xl border border-white/10 bg-black/30 p-5 transition hover:border-[#D9A441]/20"
                  >
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold text-white">
                            {contact.full_name}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              contact.is_visible
                                ? "bg-green-500/10 text-green-400"
                                : "bg-white/10 text-white/40"
                            }`}
                          >
                            {contact.is_visible ? "Visible" : "Hidden"}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-medium text-[#D9A441]">
                          {contact.position}
                        </p>

                        <a
                          href={`tel:${contact.contact_number.replace(/\s/g, "")}`}
                          className="mt-3 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
                        >
                          <Phone size={15} />
                          {contact.contact_number}
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleVisibility(contact)}
                          title={contact.is_visible ? "Hide contact" : "Show contact"}
                          className="rounded-xl border border-white/10 p-3 text-white/50 transition hover:border-[#D9A441]/30 hover:text-[#D9A441]"
                        >
                          {contact.is_visible ? (
                            <Eye size={17} />
                          ) : (
                            <EyeOff size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEdit(contact)}
                          title="Edit contact"
                          className="rounded-xl border border-white/10 p-3 text-white/50 transition hover:border-[#D9A441]/30 hover:text-[#D9A441]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteContact(contact)}
                          title="Delete contact"
                          className="rounded-xl border border-white/10 p-3 text-white/50 transition hover:border-red-500/30 hover:text-red-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="mt-6 flex items-center gap-2 text-sm text-white/40 transition hover:text-[#D9A441] disabled:opacity-40"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh Contacts
          </button>
        </section>

        <div className="mt-8 rounded-xl border border-[#D9A441]/10 bg-[#D9A441]/5 p-5">
          <p className="text-sm leading-7 text-white/50">
            <span className="font-semibold text-[#D9A441]">Note:</span>{" "}
            Only Creator and Admin accounts can manage these settings.
            Visible leadership contacts will appear in the Phone section
            of the public Contact Us page.
          </p>
        </div>
      </div>
    </div>
  );
}
