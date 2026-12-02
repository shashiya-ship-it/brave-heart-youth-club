
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck, UserPlus } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-[#080808] px-6 pb-20 pt-32">

      {/* Background Effects */}
      <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[150px]" />
      <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[150px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_20%,_#080808_85%)]" />

      {/* Main Content */}
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-2">

        {/* Left Content */}
        <div className="order-2 lg:order-1">

          <div className="mb-8 flex items-center gap-3">
            <span className="h-px w-10 bg-[#D9A441]" />
            <span className="text-xs font-bold tracking-[0.35em] text-[#D9A441]">
              YOUTH CLUB WEGALLA
            </span>
          </div>

          <h1 className="text-5xl font-black leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl">
            UNITED BY
            <br />
            <span className="text-[#D9A441]">HEART.</span>
            <br />
            DRIVEN BY
            <br />
            PURPOSE.
          </h1>

          <div className="mt-8 h-1 w-24 rounded-full bg-[#D9A441]" />

          <p className="mt-8 max-w-xl text-base leading-8 text-white/60 sm:text-lg">
            එකමුතුකමෙන්, සහයෝගයෙන් සහ කැපවීමෙන් අපේ සමාජය වෙනුවෙන්
            යහපත් හෙට දවසක් නිර්මාණය කරමු.
          </p>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/40 sm:text-base">
            Together, we create positive change and build a stronger community.
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap gap-4">

            <Link
              href="/about"
              className="group flex items-center gap-3 rounded-full bg-[#D9A441] px-7 py-4 text-sm font-bold text-black transition duration-300 hover:-translate-y-1 hover:bg-[#EDC36C]"
            >
              Discover Our Club
              <ArrowUpRight size={18} />
            </Link>

            <Link
              href="/activities"
              className="group flex items-center gap-3 rounded-full border border-white/20 px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:-translate-y-1 hover:border-[#D9A441] hover:text-[#D9A441]"
            >
              Explore Activities
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/signup"
              className="group flex items-center gap-3 rounded-full border border-[#D9A441]/50 bg-[#D9A441]/10 px-7 py-4 text-sm font-semibold text-[#D9A441] transition duration-300 hover:-translate-y-1 hover:bg-[#D9A441] hover:text-black"
            >
              Become a Member
              <UserPlus size={18} />
            </Link>

          </div>

          {/* Bottom Message */}
          <div className="mt-14 flex items-center gap-3">
            <ShieldCheck className="text-[#D9A441]" size={20} />
            <span className="text-xs font-semibold tracking-[0.25em] text-white/50">
              TOGETHER WE ARE STRONGER
            </span>
          </div>

        </div>

        {/* Right Logo Area */}
        <div className="relative order-1 flex items-center justify-center lg:order-2">

          <div className="absolute h-72 w-72 rounded-full bg-[#D9A441]/15 blur-[100px] sm:h-96 sm:w-96" />

          <div className="absolute h-[280px] w-[280px] rounded-full border border-[#D9A441]/10 sm:h-[430px] sm:w-[430px]" />

          <div className="absolute h-[230px] w-[230px] rounded-full border border-[#D9A441]/10 sm:h-[360px] sm:w-[360px]" />

          {/* Official Club Logo */}
          <div className="relative z-10 w-full max-w-[320px] sm:max-w-[440px]">
            <Image
              src="/logo/brave-heart-logo.webp"
              alt="Brave Heart Youth Club Wegalla Official Emblem"
              width={640}
              height={640}
              priority
              className="h-auto w-full object-contain drop-shadow-[0_0_35px_rgba(217,164,65,0.18)]"
            />
          </div>

          {/* Decorative Bottom Label */}
          <div className="absolute -bottom-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#D9A441]/30 bg-[#111111]/90 px-6 py-3 backdrop-blur-md">
            <span className="text-[10px] font-bold tracking-[0.3em] text-[#D9A441]">
              BRAVE HEART • WEGALLA
            </span>
          </div>

        </div>

      </div>
    </section>
  );
}
