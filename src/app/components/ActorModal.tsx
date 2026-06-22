"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Loader2 } from "lucide-react";
import type { ActorDetail } from "@/app/types";

interface ActorModalProps {
  loading: boolean;
  detail: ActorDetail | null;
  onClose: () => void;
}

export default function ActorModal({ loading, detail, onClose }: ActorModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={detail ? `${detail.name} details` : "Actor details"}
    >
      <div
        className="bg-[#2b2a3e] rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-white/[0.08]"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#ffbade] animate-spin" />
          </div>
        ) : (
          detail && (
            <>
              <div className="sticky top-0 bg-[#2b2a3e] p-4 border-b border-white/[0.08] flex items-center justify-between z-10">
                <h3 className="text-lg font-semibold text-white">
                  {detail.name}
                </h3>
                <button
                  onClick={onClose}
                  aria-label="Close modal"
                  className="text-[#aaaaaa] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <div className="flex gap-6 mb-6">
                  <Image
                    src={detail.imageUrl}
                    alt={detail.name}
                    width={128}
                    height={176}
                    className="w-32 h-44 object-cover rounded-lg shrink-0"
                    unoptimized
                  />
                  <div className="min-w-0">
                    <p className="text-[#ffbade] text-sm font-medium mb-1">
                      {detail.type}
                    </p>
                    {detail.japanese && (
                      <p className="text-[#aaaaaa] text-sm mb-3">
                        {detail.japanese}
                      </p>
                    )}
                    <div
                      className="text-[#aaaaaa] text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: detail.bio }}
                    />
                  </div>
                </div>

                {detail.voiceActingRoles?.length > 0 && (
                  <div>
                    <h4 className="text-white font-medium mb-3">
                      Voice Acting Roles
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {detail.voiceActingRoles.map((role) => (
                        <Link
                          key={`${role.anime.id}-${role.character.id}`}
                          href={`/search?q=${encodeURIComponent(role.anime.title)}`}
                          onClick={onClose}
                          className="bg-[#403f59] rounded-lg overflow-hidden hover:ring-1 hover:ring-[#ffbade]/50 transition-all"
                        >
                          <div className="relative aspect-[2/3]">
                            <Image
                              src={role.anime.poster}
                              alt={role.anime.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="p-2">
                            <p className="text-white text-xs font-medium truncate">
                              {role.anime.title}
                            </p>
                            <p className="text-[#aaaaaa] text-xs truncate">
                              as {role.character.name}
                            </p>
                            <p className="text-white/30 text-xs">
                              {role.anime.typeAndYear}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
