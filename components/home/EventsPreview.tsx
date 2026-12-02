
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";

const events = [
  {
    number: "01",
    category: "Community Event",
    title: "Community Development Programme",
    description:
      "අපේ ගමේ දියුණුව වෙනුවෙන් තරුණ අපි එකතු වී ක්‍රියාත්මක කරන ප්‍රජා වැඩසටහන්.",
    date: "Coming Soon",
    location: "Wegalla",
  },
  {
    number: "02",
    category: "Sports Event",
    title: "Sports & Recreation",
    description:
      "ක්‍රීඩාව තුළින් එකමුතුකම, සහයෝගීතාව සහ තරුණ දක්ෂතා ඉදිරියට ගෙන යමු.",
    date: "Coming Soon",
    location: "Wegalla",
  },
  {
    number: "03",
    category: "Social Event",
    title: "Social Service Programme",
    description:
      "අවශ්‍යතා ඇති අයට සහය වෙමින් සමාජයට යහපත් සේවයක් ලබාදීම අපගේ අරමුණයි.",
    date: "Coming Soon",
    location: "Wegalla",
  },
];

export default function EventsPreview() {
  return (
    <section className="relative overflow-hidden bg-[#080808] px-6 py-24 sm:py-32">
      <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#D9A441]">
              Stay Connected
            </p>

            <h2 className="mt-5 text-4xl font-bold text-white sm:text-5xl">
              Upcoming <span className="text-[#D9A441]">Events</span>
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/55 sm:text-base">
              අපගේ ඉදිරි වැඩසටහන් සහ විශේෂ අවස්ථා සමඟ සම්බන්ධ වෙන්න.
              Be part of our journey and make every moment meaningful.
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex w-fit items-center gap-3 rounded-full border border-[#D9A441]/50 px-6 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
          >
            View All Events
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <div
              key={event.number}
              className="group rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#D9A441]/50"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-[#D9A441]/30 px-4 py-2 text-xs font-semibold text-[#D9A441]">
                  {event.category}
                </span>

                <span className="text-sm font-bold text-white/20">
                  {event.number}
                </span>
              </div>

              <h3 className="mt-8 text-2xl font-bold leading-snug text-white">
                {event.title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/50">
                {event.description}
              </p>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <CalendarDays size={17} className="text-[#D9A441]" />
                  {event.date}
                </div>

                <div className="flex items-center gap-3 text-sm text-white/60">
                  <MapPin size={17} className="text-[#D9A441]" />
                  {event.location}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-white/30">
          Event dates and details will be announced soon.
        </p>
      </div>
    </section>
  );
}
