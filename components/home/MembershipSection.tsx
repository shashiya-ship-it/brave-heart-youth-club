
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Image as ImageIcon,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const benefits = [
  {
    icon: ImageIcon,
    title: "Exclusive Gallery",
    description: "Access members-only club photos and memories.",
  },
  {
    icon: Users,
    title: "Member Community",
    description: "Explore our club members and member-only areas.",
  },
  {
    icon: ShoppingBag,
    title: "Member Shopping",
    description: "Access member-only ordering features in our club shop.",
  },
];

export default function MembershipSection() {
  return (
    <section className="relative overflow-hidden border-y border-[#D9A441]/15 bg-[#0D0D0D] px-5 py-20 sm:px-8 lg:py-28">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-[#D9A441]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-[#D9A441]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/30 bg-[#D9A441]/10 px-4 py-2">
            <ShieldCheck size={16} className="text-[#D9A441]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#D9A441]">
              MEMBERSHIP ACCESS
            </span>
          </div>

          <h2 className="text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
            BECOME A{" "}
            <span className="text-[#D9A441]">BRAVE HEART</span>
            <br />
            MEMBER!
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
            Join our community and unlock exclusive club features.
            Create your account and become an approved member of
            Brave Heart Youth Club Wegalla.
          </p>

        </div>

        {/* Benefits */}
        <div className="mt-14 grid gap-5 md:grid-cols-3">

          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="group rounded-2xl border border-white/10 bg-[#111111] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#D9A441]/50"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-black">
                  <Icon size={24} />
                </div>

                <h3 className="text-lg font-bold text-white">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-400">
                  {benefit.description}
                </p>
              </div>
            );
          })}

        </div>

        {/* Approval Information */}
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[#D9A441]/25 bg-[#D9A441]/5 p-6 sm:p-8">

          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#D9A441]/15">
              <ShieldCheck size={30} className="text-[#D9A441]" />
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-bold text-white">
                Admin / Creator Approval Required
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                Registration alone does not unlock member-only features.
                Your account must be reviewed and approved by our Club
                Admin or Creator before access is granted.
              </p>
            </div>

          </div>

          <div className="my-6 border-t border-white/10" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <CheckCircle2 size={15} className="text-[#D9A441]" />
              Create Account
            </div>

            <ArrowRight size={16} className="mx-auto hidden text-[#D9A441] sm:block" />

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <CheckCircle2 size={15} className="text-[#D9A441]" />
              Approval
            </div>

            <ArrowRight size={16} className="mx-auto hidden text-[#D9A441] sm:block" />

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <CheckCircle2 size={15} className="text-[#D9A441]" />
              Member Access
            </div>

          </div>

        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

          <Link
            href="/signup"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9A441] px-8 py-4 text-sm font-bold text-black transition duration-300 hover:bg-[#EDC36C] sm:w-auto"
          >
            Create Your Account
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/login"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-8 py-4 text-sm font-semibold text-white transition duration-300 hover:border-[#D9A441] hover:text-[#D9A441] sm:w-auto"
          >
            Already a Member? Login
          </Link>

        </div>

      </div>
    </section>
  );
}
