"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Captions, Mic } from "lucide-react";
import EpisodeList from "../EpisodeList";
import { apiFetch } from "@/utils/api";
import type { AnimeDetails, Episode, EpisodesApiResponse } from "@/app/types";

interface EpisodesTabProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function EpisodesTab({ animeData, animeId }: EpisodesTabProps) {
  const router = useRouter();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedType, setSelectedType] = useState<"sub" | "dub">("sub");

  useEffect(() => {
    apiFetch<EpisodesApiResponse>(`/episodes/${animeId}`)
      .then((data) => {
        if (data.success && data.data) {
          setEpisodes(data.data);
        }
      })
      .catch((err) => console.error("Failed to fetch episodes:", err));
  }, [animeId]);

  const handleEpisodeSelect = (episodeNumber: number) => {
    router.push(`/anime/${animeId}/watch?ep=${episodeNumber}&type=${selectedType}`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Episodes</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedType("sub")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              selectedType === "sub"
                ? "bg-[#b0e3af]/20 text-[#b0e3af]"
                : "bg-[#1a1a1f] text-[#aaaaaa] hover:text-white"
            }`}
          >
            <Captions className="w-4 h-4" />
            SUB
          </button>
          {animeData.episodes.dub > 0 && (
            <button
              onClick={() => setSelectedType("dub")}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedType === "dub"
                  ? "bg-[#c9b2ff]/20 text-[#c9b2ff]"
                  : "bg-[#1a1a1f] text-[#aaaaaa] hover:text-white"
              }`}
            >
              <Mic className="w-4 h-4" />
              DUB
            </button>
          )}
        </div>
      </div>
      <EpisodeList
        episodes={episodes}
        animeId={animeId}
        type={selectedType}
        onEpisodeSelect={handleEpisodeSelect}
        maxHeight="600px"
      />
    </div>
  );
}
