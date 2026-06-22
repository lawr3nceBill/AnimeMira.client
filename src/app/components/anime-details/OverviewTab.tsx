"use client";

import { useRouter } from "next/navigation";
import AnimeCard from "../homecards/AnimeCard";
import CharacterSection from "../CharacterSection";
import type { AnimeDetails } from "@/app/types";

interface OverviewTabProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function OverviewTab({ animeData, animeId }: OverviewTabProps) {
  const router = useRouter();

  return (
    <div className="space-y-12">
      {/* Synopsis
      <section>
        <h2 className="text-[22px] font-semibold text-[#ffbade] mb-4">Synopsis</h2>
        <p className="text-[#aaaaaa] leading-relaxed text-[13px] font-light">
          {animeData.synopsis}
        </p>
      </section> */}

      {/* More Seasons */}
      {animeData.moreSeasons && animeData.moreSeasons.length > 1 && (
        <section>
          <h2 className="text-[22px] font-semibold text-[#ffbade] mb-4">
            More Seasons
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {animeData.moreSeasons.map((season) => (
              <button
                key={season.id}
                onClick={() =>
                  router.push(`/anime/${season.id}`)
                }
                className={`relative overflow-hidden h-[60px] rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${
                  season.isActive
                    ? "border border-[#ffbade]"
                    : "bg-white/10 hover:border hover:border-[#ffbade]/50"
                }`}
                style={{ width: "calc(16.66% - 0.75rem)", minWidth: "120px" }}
                title={season.title}
              >
                {season.poster && (
                  <div
                    className="absolute inset-[-10px] bg-cover bg-center opacity-30"
                    style={{
                      backgroundImage: `url(${season.poster})`,
                      filter: "blur(3px)",
                    }}
                  />
                )}
                <span className={`relative z-10 text-center line-clamp-2 px-2.5 ${
                  season.isActive ? "text-[#ffbade]" : "text-white"
                }`}>
                  {season.alternativeTitle || season.title}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Characters & Voice Actors (sourced from AniList) */}
      <CharacterSection title={animeData.title} />

      {/* Recommended for you */}
      {animeData.mostPopular && animeData.mostPopular.length > 0 && (
        <section>
          <h2 className="text-[22px] font-semibold text-[#ffbade] mb-4">
            Recommended for you
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {animeData.mostPopular.slice(0, 12).map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
