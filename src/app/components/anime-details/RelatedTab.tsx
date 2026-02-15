import { Users } from "lucide-react";
import AnimeCard from "../homecards/AnimeCard";
import type { AnimeDetails } from "@/app/types";

interface RelatedTabProps {
  animeData: AnimeDetails;
}

export default function RelatedTab({ animeData }: RelatedTabProps) {
  if (animeData.related && animeData.related.length > 0) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {animeData.related.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>
    );
  }

  return (
    <div className="text-center py-16">
      <Users className="w-12 h-12 text-[#2a2a2e] mx-auto mb-4" />
      <p className="text-[#666666]">No related anime found.</p>
    </div>
  );
}
