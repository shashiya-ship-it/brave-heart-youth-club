
"use client";

import { Package, ShoppingBag, Boxes } from "lucide-react";

type StatsCardsProps = {
  totalProducts: number;
  publishedProducts: number;
  totalStock: number;
};

export default function StatsCards({
  totalProducts,
  publishedProducts,
  totalStock,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
    },
    {
      title: "Published Products",
      value: publishedProducts,
      icon: ShoppingBag,
    },
    {
      title: "Total Stock",
      value: totalStock,
      icon: Boxes,
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-white/10 bg-[#111111] p-6 transition hover:border-[#D9A441]/40"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">{stat.title}</p>

              <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
                <Icon size={21} />
              </div>
            </div>

            <p className="mt-5 text-3xl font-bold text-white">
              {stat.value.toLocaleString()}
            </p>
          </div>
        );
      })}
    </div>
  );
}
