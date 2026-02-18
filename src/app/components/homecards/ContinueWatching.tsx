"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Captions, ChevronRight, Mic, Play, X } from "lucide-react";

interface ContinueWatchingEntry {
  id?: string;
  data_id?: string;
  episodeId: string;
  episodeNum: string;
  adultContent?: boolean;
  poster: string;
  title: string;
  japanese_title?: string;
  leftAt: number;
}

export default function ContinueWatching() {
  const [entries, setEntries] = useState<ContinueWatchingEntry[]>([]);

  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("continueWatching") || "[]"
    ) as ContinueWatchingEntry[];
    setEntries(stored.filter((e) => e.leftAt > 0).reverse());
  }, []);

  const removeEntry = (e: React.MouseEvent, dataId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const stored = JSON.parse(
      localStorage.getItem("continueWatching") || "[]"
    ) as ContinueWatchingEntry[];
    const updated = stored.filter((e) => e.data_id !== dataId);
    localStorage.setItem("continueWatching", JSON.stringify(updated));
    setEntries(updated.filter((e) => e.leftAt > 0).reverse());
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (entries.length === 0) return null;

  const displayEntries = entries.slice(0, 12);

  return (
    <section className="mb-10">
      <div className="flex items-center gap-4 mb-5">
        <h2 className="text-[22px] font-semibold text-[#ffbade]">Continue Watching</h2>
        {entries.length > 0 && (
          <Link
            href="/continue-watching"
            className="flex items-center gap-1 text-sm text-[#aaaaaa] hover:text-[#ffbade] transition-colors"
          >
            View more
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {displayEntries.map((entry) => (
          <Link
            key={entry.data_id || entry.episodeId}
            href={`/anime/${entry.data_id}/watch?ep=${entry.episodeNum}`}
            className="group block anime-card"
          >
            <div className="relative overflow-hidden">
              {/* Poster Image */}
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded">
                <Image
                  src={entry.poster}
                  alt={entry.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Bottom gradient */}
                <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-[#201f31] to-transparent z-[1] pointer-events-none" />

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-[3]">
                  <div className="w-11 h-11 rounded-full bg-[#ffbade] flex items-center justify-center">
                    <Play className="w-5 h-5 text-[#111] fill-current ml-0.5" />
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    if (entry.data_id) removeEntry(e, entry.data_id);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#201f31]/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 z-[4]"
                >
                  <X className="w-3.5 h-3.5 text-white" />
                </button>

                {/* Episode badge - top left */}
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#ffbade] text-[#201f31] text-xs font-medium rounded z-[2]">
                  EP {entry.episodeNum}
                </div>

                {/* Left at time - bottom left */}
                <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#201f31]/80 rounded text-[11px] font-semibold text-white z-[2]">
                  {formatTime(entry.leftAt)}
                </div>
              </div>

              {/* Title + Meta */}
              <div className="mt-2 px-0.5">
                <h3 className="text-sm font-medium text-white line-clamp-1 group-hover:text-[#ffbade] transition-colors">
                  {entry.title}
                </h3>
                <p className="text-xs text-white/40 mt-0.5">Continue watching</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
