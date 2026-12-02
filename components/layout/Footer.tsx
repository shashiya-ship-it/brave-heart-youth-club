import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080808] px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row">

        <div>
          <h2 className="text-2xl font-black tracking-[0.12em] text-[#D9A441]">
            BRAVE HEART
          </h2>
          <p className="mt-2 text-xs tracking-[0.3em] text-white/50">
            YOUTH CLUB WEGALLA
          </p>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/50">
            එකමුතුකමෙන් ශක්තිමත් සමාජයක්.
            Together We Are Stronger.
          </p>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-bold text-white">QUICK LINKS</h3>
          <div className="flex flex-col gap-3 text-sm text-white/50">
            <Link href="/about" className="hover:text-[#D9A441]">About Us</Link>
            <Link href="/activities" className="hover:text-[#D9A441]">Activities</Link>
            <Link href="/events" className="hover:text-[#D9A441]">Events</Link>
            <Link href="/gallery" className="hover:text-[#D9A441]">Gallery</Link>
            <Link href="/contact" className="flex items-center gap-1 hover:text-[#D9A441]">
              Contact Us <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6">
        <p className="text-center text-xs text-white/40">
          © 2026 Brave Heart Youth Club Wegalla. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}