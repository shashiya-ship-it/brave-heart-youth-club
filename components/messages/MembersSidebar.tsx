"use client";

import Image from "next/image";
import { Camera, Loader2, Users } from "lucide-react";
import type { OnlineMember } from "./types";

type Props = {
  profileName: string;
  avatarUrl: string;
  onlineMembers: OnlineMember[];
  uploading: boolean;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onUploadAvatar: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenFile: () => void;
  userId: string;
};

export default function MembersSidebar({
  profileName,
  avatarUrl,
  onlineMembers,
  uploading,
  fileRef,
  onUploadAvatar,
  onOpenFile,
  userId,
}: Props) {
  return (
    <div className="flex min-h-0 flex-col gap-5">
      <section className="flex shrink-0 flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#111111] p-5">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D9A441]/50 bg-[#D9A441]/10 text-xl font-bold text-[#D9A441]">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Profile picture"
              fill
              unoptimized
              className="object-cover"
              sizes="56px"
            />
          ) : (
            profileName.charAt(0).toUpperCase()
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{profileName}</p>
          <p className="mt-1 text-xs text-gray-500">
            Your Chat Profile Picture
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onUploadAvatar}
        />

        <button
          type="button"
          onClick={onOpenFile}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A441]/40 px-4 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441]/10 disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Camera size={17} />
          )}
          {uploading ? "Uploading..." : "Change Photo"}
        </button>
      </section>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6">
        <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
              <Users size={21} />
            </div>

            <div>
              <h2 className="font-bold">Online Members</h2>
              <p className="text-xs text-gray-500">
                Members currently in the chat
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs font-bold text-green-400">
            {onlineMembers.length} Online
          </span>
        </div>

        {onlineMembers.length === 0 ? (
          <p className="py-3 text-sm text-gray-500">
            No members are currently online.
          </p>
        ) : (
          <div className="flex min-h-0 flex-wrap content-start gap-3 overflow-y-auto pr-1">
            {onlineMembers.map((member) => (
              <div
                key={member.user_id}
                className="flex min-w-[90px] flex-col items-center gap-2 rounded-xl border border-white/5 bg-[#080808] px-3 py-3"
              >
                <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-green-500/50 bg-[#D9A441]/10 text-lg font-bold text-[#D9A441]">
                  {member.avatar_url ? (
                    <Image
                      src={member.avatar_url}
                      alt={member.full_name}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="48px"
                    />
                  ) : (
                    member.full_name.charAt(0).toUpperCase()
                  )}

                  <span className="absolute bottom-0 right-0 z-10 h-3.5 w-3.5 rounded-full border-2 border-[#080808] bg-green-400" />
                </div>

                <p className="max-w-[100px] truncate text-center text-xs font-semibold text-gray-200">
                  {member.user_id === userId ? "You" : member.full_name}
                </p>

                <span className="text-[10px] font-semibold text-green-400">
                  Online
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}