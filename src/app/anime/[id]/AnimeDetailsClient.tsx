"use client";

import { useState } from "react";
import type { AnimeDetails } from "@/app/types";
import HeroSection from "../../components/anime-details/HeroSection";
import OverviewTab from "../../components/anime-details/OverviewTab";
import EpisodesTab from "../../components/anime-details/EpisodesTab";
import RelatedTab from "../../components/anime-details/RelatedTab";

interface AnimeDetailsClientProps {
  animeData: AnimeDetails;
  animeId: string;
}

type TabKey = "overview" | "episodes" | "related";

const TABS: { key: TabKey; label: string | ((data: AnimeDetails) => string) }[] = [
  { key: "overview", label: "Overview" },
  { key: "episodes", label: (data) => `Episodes (${data.episodes.eps})` },
  { key: "related", label: "Related" },
];

export default function AnimeDetailsClient({
  animeData,
  animeId,
}: AnimeDetailsClientProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  return (
    <div className="min-h-screen bg-[#201f31]">
      <HeroSection animeData={animeData} animeId={animeId} />

      {/* Tabs Navigation */}
      <div className="sticky top-[70px] z-20 bg-[#201f31] border-b border-white/[0.08]">
        <div className="max-w-[1800px] mx-auto px-4">
          <nav className="flex gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-4 text-sm font-medium transition-colors relative ${
                  activeTab === tab.key
                    ? "text-[#ffbade]"
                    : "text-[#aaaaaa] hover:text-white"
                }`}
              >
                {typeof tab.label === "function"
                  ? tab.label(animeData)
                  : tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ffbade]"></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1800px] mx-auto px-4 py-8">
        {activeTab === "overview" && (
          <OverviewTab animeData={animeData} animeId={animeId} />
        )}
        {activeTab === "episodes" && (
          <EpisodesTab animeData={animeData} animeId={animeId} />
        )}
        {activeTab === "related" && <RelatedTab animeData={animeData} />}
      </div>
    </div>
  );
}
