
"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  Send,
  UserRound,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type LeadershipContact = {
  id: string;
  full_name: string;
  position: string;
  contact_number: string;
};

export default function ContactPage() {
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [contacts, setContacts] = useState<LeadershipContact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadContactDetails() {
      const [settingsResult, contactsResult] = await Promise.all([
        supabase
          .from("club_contact_settings")
          .select("email")
          .eq("id", 1)
          .maybeSingle(),

        supabase
          .from("club_leadership_contacts")
          .select("id, full_name, position, contact_number")
          .eq("is_visible", true)
          .order("display_order", { ascending: true })
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (!settingsResult.error) {
        setEmail(settingsResult.data?.email || "");
      }

      if (!contactsResult.error) {
        setContacts(
          (contactsResult.data || []) as LeadershipContact[]
        );
      }

      setLoading(false);
    }

    loadContactDetails();

    return () => {
      active = false;
    };
  }, [supabase]);

  const formAction = email
    ? `https://formsubmit.co/${encodeURIComponent(email)}`
    : undefined;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#080808] px-6 pb-24 pt-40">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              Get In Touch
            </p>

            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-6xl">
              Contact <span className="text-[#D9A441]">Us</span>
            </h1>

            <p className="mt-7 text-base leading-8 text-white/60">
              අපේ Youth Club එක සමඟ සම්බන්ධ වෙන්න ඔබටත් පුළුවන්.
              ඔබගේ අදහස්, යෝජනා සහ විමසීම් අප වෙත යොමු කරන්න.
              We'd love to hear from you!
            </p>
          </div>

          <div className="mt-16 grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Let's Connect
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/50">
                අපේ ගමනට එකතු වෙන්න, වැඩසටහන් පිළිබඳ විමසන්න
                හෝ අප සමඟ අදහස් බෙදාගන්න.
              </p>

              <div className="mt-10 space-y-9">
                {/* LOCATION */}
                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Location
                    </h3>
                    <p className="mt-2 text-sm text-white/50">
                      Wegalla, Sri Lanka
                    </p>
                  </div>
                </div>

                {/* EMAIL */}
                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                    <Mail size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">
                      Email
                    </h3>

                    {loading ? (
                      <p className="mt-2 flex items-center gap-2 text-sm text-white/40">
                        <Loader2 size={14} className="animate-spin" />
                        Loading email...
                      </p>
                    ) : email ? (
                      <a
                        href={`mailto:${email}`}
                        className="mt-2 block break-all text-sm text-white/60 transition hover:text-[#D9A441]"
                      >
                        {email}
                      </a>
                    ) : (
                      <p className="mt-2 text-sm text-white/50">
                        Contact details coming soon
                      </p>
                    )}
                  </div>
                </div>

                {/* PHONE / LEADERSHIP CONTACTS */}
                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                    <Phone size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white">
                      Phone
                    </h3>

                    {loading ? (
                      <p className="mt-3 flex items-center gap-2 text-sm text-white/40">
                        <Loader2 size={14} className="animate-spin" />
                        Loading contacts...
                      </p>
                    ) : contacts.length === 0 ? (
                      <p className="mt-2 text-sm text-white/50">
                        Contact details coming soon
                      </p>
                    ) : (
                      <div className="mt-4 space-y-4">
                        {contacts.map((contact) => (
                          <div
                            key={contact.id}
                            className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-[#D9A441]/30"
                          >
                            <div className="flex items-start gap-3">
                              <UserRound
                                size={17}
                                className="mt-1 shrink-0 text-[#D9A441]"
                              />

                              <div className="min-w-0">
                                <p className="font-semibold text-white">
                                  {contact.full_name}
                                </p>

                                <p className="mt-1 text-xs font-medium text-[#D9A441]">
                                  {contact.position}
                                </p>

                                <a
                                  href={`tel:${contact.contact_number.replace(/[^\d+]/g, "")}`}
                                  className="mt-3 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-[#D9A441]"
                                >
                                  <Phone size={14} />
                                  {contact.contact_number}
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* MESSAGE FORM */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-7 sm:p-10">
              <h2 className="text-2xl font-bold text-white">
                Send Us a Message
              </h2>

              <p className="mt-3 text-sm text-white/50">
                ඔබගේ පණිවිඩය අප වෙත යොමු කරන්න.
              </p>

              <form
                action={formAction}
                method="POST"
                className="mt-8 space-y-5"
              >
                <input
                  type="hidden"
                  name="_subject"
                  value="New Message - Brave Heart Youth Club Wegalla"
                />

                <input
                  type="hidden"
                  name="_template"
                  value="table"
                />

                <input
                  type="hidden"
                  name="_captcha"
                  value="true"
                />

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Your Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D9A441]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D9A441]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Subject
                  </label>

                  <input
                    type="text"
                    name="subject"
                    required
                    placeholder="Enter message subject"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D9A441]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Your Message
                  </label>

                  <textarea
                    name="message"
                    required
                    rows={5}
                    placeholder="Write your message here..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#D9A441]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!email}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D9A441] px-6 py-4 font-bold text-black transition hover:bg-[#F5D17A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Send Message
                  <Send size={18} />
                </button>

                {!email && !loading && (
                  <p className="text-center text-xs text-white/40">
                    Admin විසින් Club Email එකක් එකතු කළ පසු
                    message form එක භාවිතා කළ හැකිය.
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* BOTTOM BANNER */}
          <div className="mt-20 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-10 text-center">
            <MessageCircle
              size={35}
              className="mx-auto text-[#D9A441]"
            />

            <h2 className="mt-5 text-2xl font-bold text-white">
              Together We Are Stronger.
            </h2>

            <p className="mt-3 text-sm text-white/50">
              Brave Heart Youth Club Wegalla
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
