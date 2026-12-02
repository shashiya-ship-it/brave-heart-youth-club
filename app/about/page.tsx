
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Heart, Users, ShieldCheck, ArrowRight, ExternalLink } from "lucide-react";

const values = [
  {
    icon: Heart,
    title: "Unity",
    description:
      "We believe in friendship, unity and standing together as one family.",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "We work together to create positive change in our community.",
  },
  {
    icon: ShieldCheck,
    title: "Commitment",
    description:
      "We move forward with dedication, responsibility and a strong purpose.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#080808] px-6 pb-24 pt-40">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              About Our Club
            </p>

            <h1 className="text-4xl font-bold leading-tight text-white sm:text-6xl">
              United By Heart.
              <span className="mt-2 block text-[#D9A441]">
                Driven By Purpose.
              </span>
            </h1>

            <p className="mt-8 text-base leading-8 text-white/60 sm:text-lg">
              Brave Heart Youth Club Wegalla is a youth club built on unity,
              friendship and a shared commitment to our community. We believe
              that together, we can create opportunities, build meaningful
              relationships and make a positive difference.
            </p>

            <Link
              href="/contact"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#D9A441] px-7 py-4 font-semibold text-black transition hover:bg-[#F5D17A]"
            >
              Connect With Us
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="mt-24">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#D9A441]">
              What We Stand For
            </p>

            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
              Our Core Values
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {values.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 transition hover:border-[#D9A441]/50"
                  >
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                      <Icon size={28} />
                    </div>

                    <h3 className="text-xl font-bold text-white">
                      {item.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-white/50">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-24 rounded-3xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-8 text-center sm:p-14">
            <h2 className="text-3xl font-bold text-white">
              Together We Are Stronger.
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/60">
              Every strong community begins with people who care, support
              one another and work towards a common purpose.
            </p>
          </div>

          {/* WEBSITE DEVELOPER CREDIT */}
          <div className="mx-auto mt-20 max-w-3xl">
            <div className="rounded-3xl border border-[#D9A441]/20 bg-gradient-to-br from-[#D9A441]/10 via-white/[0.02] to-transparent p-7 sm:p-10">
              <p className="text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">
                Website Designed & Developed By
              </p>

              <div className="mt-7 flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-7">
                <Link
                  href="https://zenora-website-one.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit ZENORA website"
                  className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#D9A441]/30 shadow-lg shadow-[#D9A441]/10 transition duration-300 hover:scale-105 hover:border-[#D9A441]"
                >
                  <Image
                    src="/zenora-logo.png"
                    alt="ZENORA Logo"
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>

                <div className="text-center sm:text-left">
                  <Link
                    href="https://zenora-website-one.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2"
                  >
                    <span className="text-3xl font-black tracking-[0.18em] text-[#D9A441] transition group-hover:text-white">
                      ZENORA
                    </span>
                    <ExternalLink
                      size={16}
                      className="text-white/40 transition group-hover:text-[#D9A441]"
                    />
                  </Link>

                  <p className="mt-2 text-[10px] tracking-[0.2em] text-white/40">
                    WEB DESIGN & DEVELOPMENT
                  </p>

                  <p className="mt-4 text-sm text-white/50">
                    Creator
                  </p>

                  <p className="mt-1 text-base font-semibold text-white">
                    Lashith Heshan
                  </p>
                </div>
              </div>

              <p className="mt-7 text-center text-[10px] tracking-[0.25em] text-[#D9A441]/60">
                YOUR VISION. OUR CREATION.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
