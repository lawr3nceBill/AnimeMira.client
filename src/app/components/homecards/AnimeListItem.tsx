import { Mic, Captions } from "lucide-react";
import { Anime } from "@/app/types";
import Link from "next/link";
import Image from "next/image";

interface AnimeListItemProps {
  anime: Anime;
}

export default function AnimeListItem({ anime }: AnimeListItemProps) {
  return (
    <Link href={`/anime/${anime.id}`} className="group">
      <div className="flex items-center gap-3 py-3">
        <div className="relative w-14 h-20 rounded overflow-hidden flex-shrink-0">
          <Image
            src={anime.poster}
            alt={anime.title}
            fill
            sizes="56px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-white group-hover:text-[#ffbade] transition-colors line-clamp-2 mb-2">
            {anime.title}
          </h4>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 text-xs font-medium bg-[#2a2a2e] text-white/80 rounded">
              {anime.type}
            </span>
            {anime.episodes.sub > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-[#b0e3af]/20 text-[#b0e3af] rounded">
                <Captions className="w-3 h-3 inline mr-1" /> SUB {anime.episodes.sub}
              </span>
            )}
            {anime.episodes.dub > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-[#c9b2ff]/20 text-[#c9b2ff] rounded">
                <Mic className="w-3 h-3 inline mr-1" /> DUB {anime.episodes.dub}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
