import Link from "next/link";
import Image from "next/image";
import { Anime } from "../../types/anime";
import { Captions, Mic } from "lucide-react";

export default function AnimeListCard({ anime }: { anime: Anime }) {
  return (
    <Link href={`/anime/${anime.id}`} className="group">
      <div className="flex items-center gap-3 p-2.5 bg-[#1a1a1f] rounded-lg hover:bg-[#242428] transition-colors">
        {/* Poster */}
        <div className="w-12 h-16 rounded overflow-hidden shrink-0">
          <Image
            src={anime.poster}
            alt={anime.title}
            width={48}
            height={64}
            className="w-full h-full object-cover"
            unoptimized
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-white line-clamp-1 group-hover:text-[#ffbade] transition-colors mb-1.5">
            {anime.title}
          </h3>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Episode Info */}
            <div className="flex items-center gap-1 text-xs">
              <Captions className="w-3 h-3 text-[#b0e3af]" />
              <span className="text-[#b0e3af]">{anime.episodes.sub}</span>
            </div>

            {anime.episodes.dub && anime.episodes.dub > 0 && (
              <div className="flex items-center gap-1 text-xs">
                <Mic className="w-3 h-3 text-[#c9b2ff]" />
                <span className="text-[#c9b2ff]">{anime.episodes.dub}</span>
              </div>
            )}

            <span className="w-1 h-1 rounded-full bg-[#666666]"></span>

            {/* Type */}
            <span className="text-xs text-[#aaaaaa]">{anime.type}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
