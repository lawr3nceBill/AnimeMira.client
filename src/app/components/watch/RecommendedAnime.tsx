"use client";

import Link from "next/link";
import Image from "next/image";
import { Play, Captions, Mic } from "lucide-react";
import type { RecommendedAnime as RecommendedAnimeType } from "@/app/types";

interface RecommendedAnimeProps {
  anime: RecommendedAnimeType[];
}

export default function RecommendedAnime({ anime }: RecommendedAnimeProps) {
  if (!anime || anime.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-white mb-4">
        Recommended for you
      </h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
        {anime.slice(0, 14).map((item) => (
          <Link
            key={item.id}
            href={`/anime/${item.id}`}
            className="group block"
          >
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2">
              <Image
                src={item.poster}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 14vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <Play className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-opacity fill-current" />
              </div>
              {/* Episode badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {item.episodes?.sub > 0 && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 bg-[#b0e3af]/90 text-[#111] text-[10px] font-semibold rounded">
                    <Captions className="w-3 h-3" />
                    {item.episodes.sub}
                  </span>
                )}
                {item.episodes?.dub > 0 && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 bg-[#B9E7FF]/90 text-[#111] text-[10px] font-semibold rounded">
                    <Mic className="w-3 h-3" />
                    {item.episodes.dub}
                  </span>
                )}
              </div>
            </div>
            <h3 className="text-sm text-[#aaaaaa] group-hover:text-white transition-colors line-clamp-2 leading-tight">
              {item.title}
            </h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-white/30">
              <span>{item.type}</span>
              {item.duration && (
                <>
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  <span>{item.duration}</span>
                </>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
