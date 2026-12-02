
import Link from "next/link";
import { ArrowUpRight, Heart, ShieldCheck, Users } from "lucide-react";

const values = [
  {
    icon: Heart,
    title: "Unity",
    description: "Building strong bonds through friendship and togetherness.",
  },
  {
    icon: Users,
    title: "Community",
    description: "Working together to create a positive impact in Wegalla.",
  },
  {
    icon: ShieldCheck,
    title: "Commitment",
    description: "Moving forward with responsibility, dedication and purpose.",
  },
];

export default function AboutPreview() {
  return (
    <section className="relative overflow-hidden bg-[#080808] px-6 py-24 sm:py-32">
      <div className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#D9A441]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              Who We Are
            </p>

            <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
              More Than a Club.
              <span className="mt-2 block text-[#D9A441]">
                One Strong Family.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/60">
              Brave Heart Youth Club Wegalla is built on unity, friendship
              and a shared purpose. We believe that when young people come
              together, they can create positive change and build a stronger
              community.
            </p>

            <p className="mt-4 max-w-xl text-base leading-8 text-white/60">
              Together, we move forward with courage, dedication and the
              spirit of helping one another.
            </p>

            <Link
              href="/about"
              className="mt-9 inline-flex items-center gap-3 rounded-full border border-[#D9A441]/50 px-7 py-3.5 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
            >
              Discover Our Story
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="grid gap-5">
            {values.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group flex gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-[#D9A441]/50 hover:bg-white/[0.06]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black">
                    <Icon size={26} />
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-white/50">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
