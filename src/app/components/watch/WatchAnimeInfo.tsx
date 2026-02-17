"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import type { AnimeDetails } from "@/app/types";

interface WatchAnimeInfoProps {
  animeInfo: AnimeDetails;
  animeId: string;
}

export default function WatchAnimeInfo({ animeInfo, animeId }: WatchAnimeInfoProps) {
  const router = useRouter();

  return (
    <div className="bg-[#2b2a3e] rounded-lg p-4 sticky top-20">
      {/* Poster */}
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-4">
        <Image
          src={animeInfo.poster}
          alt={animeInfo.title}
          fill
          className="object-cover"
        />
      </div>
      {/* Info */}
      <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
        {animeInfo.title}
      </h3>
      {animeInfo.alternativeTitle && (
        <p className="text-[#888888] text-xs mb-2 line-clamp-1">
          {animeInfo.alternativeTitle}
        </p>
      )}
      <div className="flex flex-wrap gap-1.5 text-xs mb-3">
        {animeInfo.MAL_score && animeInfo.MAL_score !== "N/A" && (
          <span className="px-2 py-1 bg-[#ffbade]/20 text-[#ffbade] rounded font-medium">
            MAL {animeInfo.MAL_score}
          </span>
        )}
        <span className="px-1.5 py-1 bg-[#201f31] text-[#aaaaaa] rounded text-xs">
          {animeInfo.type}
        </span>
        <span className="px-1.5 py-1 bg-[#201f31] text-[#aaaaaa] rounded text-xs">
          {animeInfo.status}
        </span>
      </div>
      {/* Synopsis */}
      <p className="text-[#aaaaaa] text-xs leading-relaxed line-clamp-6 mb-2">
        {animeInfo.synopsis}
      </p>
      <button
        onClick={() => router.push(`/anime/${animeId}`)}
        className="text-[#ffbade] text-xs hover:underline"
      >
        Read more
      </button>
      {/* Genres */}
      {animeInfo.genres && animeInfo.genres.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {animeInfo.genres.slice(0, 4).map((genre) => (
            <span
              key={genre}
              className="px-1.5 py-0.5 bg-[white/[0.08]] text-[#888888] text-xs rounded"
            >
              {genre}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
