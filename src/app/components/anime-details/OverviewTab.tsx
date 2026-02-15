"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import AnimeCard from "../homecards/AnimeCard";
import CharacterSection from "../CharacterSection";
import AnimeInfoSidebar from "./AnimeInfoSidebar";
import type { AnimeDetails } from "@/app/types";

interface OverviewTabProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function OverviewTab({ animeData, animeId }: OverviewTabProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-8">
        {/* Synopsis */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4">Synopsis</h2>
          <p className="text-[#aaaaaa] leading-relaxed">{animeData.synopsis}</p>
        </section>

        {/* Characters & Voice Actors */}
        <CharacterSection animeId={animeId} />

        {/* More Seasons */}
        {animeData.moreSeasons && animeData.moreSeasons.length > 1 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">
              More Seasons
            </h3>
            <div className="flex flex-wrap gap-2">
              {animeData.moreSeasons.map((season) => (
                <button
                  key={season.id}
                  onClick={() =>
                    router.push(`/anime/${season.id}/watch?ep=1&type=sub`)
                  }
                  className={`relative overflow-hidden w-[180px] h-[80px] px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center ${
                    season.isActive
                      ? "ring-2 ring-[#ffbade]"
                      : "hover:ring-2 hover:ring-[#ffbade]/50"
                  }`}
                  title={season.title}
                >
                  {season.poster && (
                    <Image
                      src={season.poster}
                      alt={season.title}
                      fill
                      className="object-cover blur-sm brightness-50"
                    />
                  )}
                  <span className="relative z-10 text-white text-center line-clamp-2">
                    {season.alternativeTitle || season.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Most Popular */}
        {animeData.mostPopular && animeData.mostPopular.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-white mb-4">
              Most Popular
            </h2>
            <div className="grid grid-cols-2 truncate sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {animeData.mostPopular.slice(0, 5).map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sidebar */}
      <AnimeInfoSidebar animeData={animeData} />
    </div>
  );
}
