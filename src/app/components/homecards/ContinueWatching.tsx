"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, X } from "lucide-react";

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
    // Show most recently updated first, filter out entries with no progress
    setEntries(stored.filter((e) => e.leftAt > 0).reverse());
  }, []);

  const removeEntry = (dataId: string) => {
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

  return (
    <section className="mb-10">
      <div className="flex items-center gap-4 mb-5">
        <h2 className="text-[22px] font-semibold text-[#ffbade]">Continue Watching</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {entries.map((entry) => (
          <Link
            key={entry.data_id || entry.episodeId}
            href={`/anime/${entry.data_id}/watch?ep=${entry.episodeNum}`}
            className="group block shrink-0 w-[160px] sm:w-[180px]"
          >
            <div className="relative bg-[#2b2a3e] rounded-lg overflow-hidden">
              {/* Poster */}
              <div className="relative aspect-[2/3] w-full overflow-hidden">
                <Image
                  src={entry.poster}
                  alt={entry.title}
                  fill
                  sizes="180px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#ffbade] flex items-center justify-center">
                    <Play className="w-5 h-5 text-[#201f31] fill-current ml-0.5" />
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (entry.data_id) removeEntry(entry.data_id);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#201f31]/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 z-10"
                >
                  <X className="w-3.5 h-3.5 text-white" />
                </button>

                {/* Episode badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#ffbade] text-[#201f31] text-xs font-medium rounded">
                  EP {entry.episodeNum}
                </div>

                {/* Left at time */}
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-[#201f31]/80 rounded text-xs text-white">
                  {formatTime(entry.leftAt)}
                </div>
              </div>

              {/* Title */}
              <div className="p-3">
                <h3 className="text-sm font-medium text-white line-clamp-2 group-hover:text-[#ffbade] transition-colors">
                  {entry.title}
                </h3>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
