
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Trophy,
  HandHeart,
  GraduationCap,
} from "lucide-react";

const activities = [
  {
    number: "01",
    title: "Community Development",
    subtitle: "ප්‍රජා සංවර්ධනය",
    description:
      "අපේ ගම සහ ප්‍රදේශයේ දියුණුව වෙනුවෙන් එකමුතුව සිදු කරන විවිධ සංවර්ධන වැඩසටහන්.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Sports & Recreation",
    subtitle: "ක්‍රීඩා හා විනෝදාස්වාදය",
    description:
      "තරුණ පරපුරේ ක්‍රීඩා කුසලතා සහ සහයෝගීතාව වර්ධනය කරන ක්‍රීඩා වැඩසටහන්.",
    icon: Trophy,
  },
  {
    number: "03",
    title: "Social Services",
    subtitle: "සමාජ සේවා",
    description:
      "අවශ්‍යතා ඇති පුද්ගලයන්ට සහය වෙමින් සමාජයට යහපත් සේවයක් ලබාදීම.",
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

export default function ActivitiesPreview() {
  return (
    <section className="relative overflow-hidden bg-[#0D0D0D] px-6 py-24 sm:py-32">
      <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              What We Do
            </p>

            <h2 className="mt-5 text-4xl font-bold text-white sm:text-5xl">
              Our <span className="text-[#D9A441]">Activities</span>
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/55 sm:text-base">
              අපේ තරුණ ශක්තිය එකතු කරමින් සමාජයේ යහපත වෙනුවෙන්
              විවිධ වැඩසටහන් සංවිධානය කිරීම අපගේ අරමුණයි.
              Together, we create a positive impact.
            </p>
          </div>

          <Link
            href="/activities"
            className="inline-flex w-fit items-center gap-3 rounded-full border border-[#D9A441]/50 px-6 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
          >
            Explore Activities
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((activity) => {
            const Icon = activity.icon;

            return (
              <div
                key={activity.number}
                className="group rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#D9A441]/50 hover:bg-white/[0.05]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold tracking-widest text-[#D9A441]/60">
                    {activity.number}
                  </span>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black">
                    <Icon size={23} />
                  </div>
                </div>

                <h3 className="mt-9 text-xl font-bold leading-snug text-white">
                  {activity.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-[#D9A441]">
                  {activity.subtitle}
                </p>

                <p className="mt-5 text-sm leading-7 text-white/50">
                  {activity.description}
                </p>

                <div className="mt-7 h-px w-full bg-white/10 transition group-hover:bg-[#D9A441]/50" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
