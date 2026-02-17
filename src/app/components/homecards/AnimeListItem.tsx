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
        <div className="relative w-[60px] h-[76px] rounded-[0.3rem] overflow-hidden flex-shrink-0">
          <Image
            src={anime.poster}
            alt={anime.title}
            fill
            sizes="60px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-white group-hover:text-[#ffbade] transition-colors line-clamp-2 mb-2">
            {anime.title}
          </h4>
          <div className="flex items-center gap-0">
            {anime.episodes.sub > 0 && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#b0e3af] text-[#111] text-[11px] font-semibold rounded-l">
                <Captions className="w-3 h-3" />
                <span>{anime.episodes.sub}</span>
              </div>
            )}
            {anime.episodes.dub > 0 && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#B9E7FF] text-[#111] text-[11px] font-semibold rounded-r">
                <Mic className="w-3 h-3" />
                <span>{anime.episodes.dub}</span>
              </div>
            )}
            <span className="text-white/30 text-xs mx-2">|</span>
            <span className="text-white/50 text-xs">{anime.type}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
