import Link from "next/link";
import { Anime } from "@/app/types";
import Image from "next/image";
import { Captions, Mic, Play } from "lucide-react";

export default function AnimeCard({ anime }: { anime: Anime }) {
  return (
    <Link href={`/anime/${anime.id}`} className="group block anime-card">
      <div className="relative bg-[#1a1a1f] rounded-lg overflow-hidden">
        {/* Poster Image */}
        <div className="relative aspect-[2/3] w-full overflow-hidden">
          <Image
            src={anime.poster}
            alt={anime.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#ffbade] flex items-center justify-center">
              <Play className="w-5 h-5 text-[#0d0d0f] fill-current ml-0.5" />
            </div>
          </div>

          {/* Type Badge */}
          <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#ffbade] text-[#0d0d0f] text-xs font-medium rounded">
            {anime.type}
          </div>

          {/* Episode Badges - Bottom */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
            <div className="flex items-center gap-1 px-2 py-1 bg-[#0d0d0f]/80 rounded text-xs">
              <Captions className="w-3 h-3 text-[#b0e3af]" />
              <span className="text-[#b0e3af] font-medium">{anime.episodes.sub}</span>
            </div>
            {anime.episodes.dub > 0 && (
              <div className="flex items-center gap-1 px-2 py-1 bg-[#0d0d0f]/80 rounded text-xs">
                <Mic className="w-3 h-3 text-[#c9b2ff]" />
                <span className="text-[#c9b2ff] font-medium">{anime.episodes.dub}</span>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="p-3">
          <h3 className="text-sm font-medium text-white line-clamp-2 group-hover:text-[#ffbade] transition-colors">
            {anime.title}
          </h3>
        </div>
      </div>
    </Link>
  );
}
