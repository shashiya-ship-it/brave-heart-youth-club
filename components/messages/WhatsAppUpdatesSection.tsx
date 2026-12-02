
"use client";

import { useEffect, useState } from "react";
import {
  MessageSquare,
  Loader2,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Post = {
  id: string;
  title: string;
  content: string;
  audience: "everyone" | "members";
  created_at: string;
};

export default function WhatsAppUpdatesSection() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadPosts() {
      const { data, error: fetchError } = await supabase
        .from("whatsapp_updates")
        .select("id, title, content, audience, created_at")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setPosts((data || []) as Post[]);
      }

      setLoading(false);
    }

    loadPosts();

    const channel = supabase
      .channel("members-whatsapp-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "whatsapp_updates",
        },
        () => loadPosts()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <section className="overflow-hidden rounded-2xl border border-green-500/20 bg-[#111111]">
      <div className="flex items-center gap-3 border-b border-white/10 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
          <MessageSquare size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">
            WhatsApp Updates
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Latest updates from our WhatsApp community
          </p>
        </div>

        <span className="ml-auto rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-400">
          {posts.length}
        </span>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {loading ? (
          <div className="flex items-center justify-center py-8 text-green-400">
            <Loader2 size={20} className="mr-2 animate-spin" />
            Loading Updates...
          </div>
        ) : error ? (
          <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </p>
        ) : posts.length === 0 ? (
          <div className="py-8 text-center">
            <MessageSquare
              size={30}
              className="mx-auto mb-3 text-gray-600"
            />
            <p className="text-sm text-gray-500">
              No WhatsApp updates available.
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-green-500/15 bg-[#080808] p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-green-500/10 px-3 py-1 text-[10px] font-bold text-green-400">
                  {post.audience === "everyone"
                    ? "Everyone"
                    : "Members Only"}
                </span>

                <span className="flex items-center gap-1 text-[10px] text-gray-500">
                  <CalendarDays size={12} />
                  {new Date(post.created_at).toLocaleString()}
                </span>
              </div>

              <h3 className="font-bold text-white">{post.title}</h3>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-400">
                {post.content}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
