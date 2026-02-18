import Link from "next/link";
import { Anime } from "@/app/types";
import Image from "next/image";
import { Captions, Mic, Play } from "lucide-react";
import AnimeHoverCard from "./AnimeHoverCard";

export default function AnimeCard({ anime }: { anime: Anime }) {
  return (
    <AnimeHoverCard animeId={anime.id}>
    <Link href={`/anime/${anime.id}`} className="group block anime-card">
      <div className="relative overflow-hidden">
        {/* Poster Image */}
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded">
          <Image
            src={anime.poster}
            alt={anime.title}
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

          {/* Episode Badges - Bottom */}
          <div className="absolute bottom-2 left-2 flex items-center gap-0 z-[2]">
            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#b0e3af] text-[#111] text-[11px] font-semibold rounded-l">
              <Captions className="w-3 h-3" />
              <span>{anime.episodes.sub}</span>
            </div>
            {anime.episodes.dub > 0 && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#B9E7FF] text-[#111] text-[11px] font-semibold rounded-r">
                <Mic className="w-3 h-3" />
                <span>{anime.episodes.dub}</span>
              </div>
            )}
          </div>
        </div>

        {/* Title + Meta */}
        <div className="mt-2 px-0.5">
          <h3 className="text-sm font-medium text-white line-clamp-1 group-hover:text-[#ffbade] transition-colors">
            {anime.title}
          </h3>
          <p className="text-xs text-white/40 mt-0.5">{anime.type}</p>
        </div>
      </div>
    </Link>
    </AnimeHoverCard>
  );
}
