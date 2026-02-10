  "use client";
import { useState } from "react";
import { Captions, Mic } from "lucide-react";
import { TopAnime, TabType } from "@/app/types";
import Link from "next/link";
import Image from "next/image";

interface TopTenSidebarProps {
  topTen?: {
    today?: TopAnime[];
    week?: TopAnime[];
    month?: TopAnime[];
  };
}

export default function TopTenSidebar({ topTen }: TopTenSidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>("today");

  const topAnime = {
    today: topTen?.today?.slice(0, 10) || [],
    week: topTen?.week?.slice(0, 10) || [],
    month: topTen?.month?.slice(0, 10) || [],
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: "today", label: "Today" },
    { key: "week", label: "Week" },
    { key: "month", label: "Month" },
  ];

  const currentList = topAnime[activeTab];

  return (
    <div className="bg-[#1a1a1f] rounded-lg p-4">
      {/* Header */}
      <h3 className="text-lg font-semibold text-white mb-4">Top 10</h3>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-[#0d0d0f] rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab.key
                ? "bg-[#ffbade] text-[#0d0d0f]"
                : "text-[#aaaaaa] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2">
          {currentList.map((anime, index) => (
            <Link key={anime.id} href={`/anime/${anime.id}`} className="group">
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#242428] transition-colors">
                {/* Rank */}
                <span
                  className={`text-lg font-bold w-6 text-center ${
                    index < 3 ? "text-[#ffbade]" : "text-[#666666]"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                {/* Poster */}
                <div className="w-12 h-16 rounded overflow-hidden shrink-0 relative">
                  <Image
                    src={anime.poster}
                    alt={anime.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-white line-clamp-2 group-hover:text-[#ffbade] transition-colors">
                    {anime.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    {anime.episodes?.sub != null && anime.episodes.sub > 0 && (
                      <div className="flex items-center gap-1 text-xs">
                        <Captions className="w-3 h-3 text-[#b0e3af]" />
                        <span className="text-[#b0e3af]">{anime.episodes.sub}</span>
                      </div>
                    )}
                    {anime.episodes?.dub != null && anime.episodes.dub > 0 && (
                      <div className="flex items-center gap-1 text-xs">
                        <Mic className="w-3 h-3 text-[#c9b2ff]" />
                        <span className="text-[#c9b2ff]">{anime.episodes.dub}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
    </div>
  );
}
