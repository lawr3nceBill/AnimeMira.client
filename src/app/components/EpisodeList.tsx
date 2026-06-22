"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Play } from "lucide-react";
import type { Episode } from "@/app/types";

interface EpisodeListProps {
  episodes: Episode[];
  animeId: string;
  currentEpisode?: number;
  type?: "sub" | "dub" | "hsub";
  onEpisodeSelect: (episodeNumber: number) => void;
}

const COMPACT_THRESHOLD = 50;
const CHUNK_SIZE = 100;

export default function EpisodeList({
  episodes,
  animeId,
  currentEpisode,
  onEpisodeSelect,
}: EpisodeListProps) {
  const totalEpisodes = episodes.length;
  const isCompactMode = totalEpisodes > COMPACT_THRESHOLD;

  const [selectedRange, setSelectedRange] = useState<string>("1-100");
  const [searchQuery, setSearchQuery] = useState("");
  const [watchedEpisodes, setWatchedEpisodes] = useState<Set<number>>(new Set());
  const episodeListRef = useRef<HTMLDivElement>(null);
  const currentEpisodeRef = useRef<HTMLButtonElement>(null);

  // Load watched episodes from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("watchedEpisodes") || "{}");
    if (stored[animeId]) {
      setWatchedEpisodes(new Set(stored[animeId]));
    }
  }, [animeId, currentEpisode]);

  // Generate episode ranges for compact mode
  const generateRanges = () => {
    if (totalEpisodes === 0) return [];
    const ranges: { label: string; start: number; end: number }[] = [];
    for (let i = 0; i < totalEpisodes; i += CHUNK_SIZE) {
      const start = i + 1;
      const end = Math.min(i + CHUNK_SIZE, totalEpisodes);
      ranges.push({ label: `${start}-${end}`, start, end });
    }
    return ranges;
  };

  const ranges = generateRanges();

  // Filter episodes based on selected range (compact mode)
  const getFilteredEpisodes = () => {
    if (!isCompactMode) return episodes;

    const [startStr, endStr] = selectedRange.split("-");
    const start = parseInt(startStr);
    const end = parseInt(endStr);
    return episodes.filter(
      (ep) => ep.episodeNumber >= start && ep.episodeNumber <= end
    );
  };

  const filteredEpisodes = getFilteredEpisodes();

  // Update selected range when current episode changes
  useEffect(() => {
    if (isCompactMode && currentEpisode && totalEpisodes > 0) {
      const rangeIndex = Math.floor((currentEpisode - 1) / CHUNK_SIZE);
      const start = rangeIndex * CHUNK_SIZE + 1;
      const end = Math.min((rangeIndex + 1) * CHUNK_SIZE, totalEpisodes);
      setSelectedRange(`${start}-${end}`);
    }
  }, [currentEpisode, totalEpisodes, isCompactMode]);

  // Auto-scroll to current episode
  useEffect(() => {
    if (currentEpisodeRef.current && episodeListRef.current) {
      setTimeout(() => {
        currentEpisodeRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [filteredEpisodes, currentEpisode]);

  // Handle search/jump to episode
  const handleSearch = () => {
    const epNum = parseInt(searchQuery);
    if (epNum >= 1 && epNum <= totalEpisodes) {
      // Update range to include the searched episode
      if (isCompactMode) {
        const rangeIndex = Math.floor((epNum - 1) / CHUNK_SIZE);
        const start = rangeIndex * CHUNK_SIZE + 1;
        const end = Math.min((rangeIndex + 1) * CHUNK_SIZE, totalEpisodes);
        setSelectedRange(`${start}-${end}`);
      }
      onEpisodeSelect(epNum);
      setSearchQuery("");
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  if (totalEpisodes === 0) {
    return (
      <div className="text-center py-8 text-white/30 text-sm">
        Loading episodes...
      </div>
    );
  }

  // Compact Mode (>50 episodes): Grid of numbers with range selector
  if (isCompactMode) {
    return (
      <div className="space-y-3">
        {/* Search Input */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              min="1"
              max={totalEpisodes}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={`Search 1-${totalEpisodes}...`}
              className="w-full bg-[#201f31] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ffbade] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!searchQuery || parseInt(searchQuery) < 1 || parseInt(searchQuery) > totalEpisodes}
            className="px-3 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:bg-white/[0.08] disabled:cursor-not-allowed text-[#201f31] disabled:text-white/30 rounded-lg transition-colors"
            title="Go to episode"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Range Selector Dropdown */}
        {ranges.length > 1 && (
          <select
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
            className="w-full bg-[#201f31] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#ffbade] cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg%20xmlns%3d%22http%3a%2f%2fwww.w3.org%2f2000%2fsvg%22%20width%3d%2224%22%20height%3d%2224%22%20viewBox%3d%220%200%2024%2024%22%20fill%3d%22none%22%20stroke%3d%22%23888888%22%20stroke-width%3d%222%22%20stroke-linecap%3d%22round%22%20stroke-linejoin%3d%22round%22%3e%3cpolyline%20points%3d%226%209%2012%2015%2018%209%22%3e%3c%2fpolyline%3e%3c%2fsvg%3e')] bg-[length:16px] bg-[right_12px_center] bg-no-repeat"
          >
            {ranges.map((range) => (
              <option key={range.label} value={range.label}>
                Episodes {range.label}
              </option>
            ))}
          </select>
        )}

        {/* Episode Grid */}
        <div
          ref={episodeListRef}
        >
          {/* compact grid 1-100 */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-5 xl:grid-cols-5 gap-2">
            {filteredEpisodes.map((ep) => {
              const isCurrent = ep.episodeNumber === currentEpisode;
              const isWatched = watchedEpisodes.has(ep.episodeNumber);
              return (
                <div key={ep.id} className="relative group/ep">
                  <button
                    ref={isCurrent ? currentEpisodeRef : null}
                    onClick={() => onEpisodeSelect(ep.episodeNumber)}
                    className={`w-full h-10 flex items-center justify-center text-sm font-medium rounded-md transition-all ${
                      isCurrent
                        ? "bg-[#ffbade]/20 text-[#ffbade] border border-[#ffbade]/50"
                        : isWatched
                          ? "bg-[#ffbade]/8 text-[#ffbade]/70 border border-[#ffbade]/20 hover:text-white hover:bg-[#403f59] hover:border-[#ffbade]/50"
                          : "bg-[#201f31] text-[#888888] hover:text-white hover:bg-[#403f59] border border-white/[0.08] hover:border-[#ffbade]/50"
                    } ${ep.isFiller ? "border-l-2 border-l-orange-500" : ""}`}
                  >
                    {ep.episodeNumber}
                  </button>

                  {/* Hover tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/ep:block z-50 pointer-events-none">
                    <div className="bg-[#1a1927] border border-white/10 rounded-lg px-3 py-2 shadow-xl shadow-black/40 whitespace-nowrap max-w-[200px]">
                      <p className="text-xs font-medium text-white truncate">
                        {ep.title || `Episode ${ep.episodeNumber}`}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {ep.isFiller && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-orange-500/20 text-orange-400 rounded">
                            Filler
                          </span>
                        )}
                        {isWatched && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-[#ffbade]/10 text-[#ffbade]/60 rounded">
                            Watched
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-[#ffbade]/20 text-[#ffbade] rounded">
                            Playing
                          </span>
                        )}
                      </div>
                      {/* Arrow */}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-white/10" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Full Mode (≤50 episodes): Compact rows with titles
  return (
    <div className="space-y-2">
      {/* Search Input (optional for smaller lists) */}
      {totalEpisodes > 20 && (
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <input
              type="number"
              min="1"
              max={totalEpisodes}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={`Jump to episode...`}
              className="w-full bg-[#201f31] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ffbade] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!searchQuery || parseInt(searchQuery) < 1 || parseInt(searchQuery) > totalEpisodes}
            className="px-3 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:bg-white/[0.08] disabled:cursor-not-allowed text-[#201f31] disabled:text-white/30 rounded-lg transition-colors"
            title="Go to episode"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Episode List */}
      <div
        ref={episodeListRef}
      >
        {episodes.map((ep, index) => {
          const isCurrent = ep.episodeNumber === currentEpisode;
          const isWatched = watchedEpisodes.has(ep.episodeNumber);
          return (
            <button
              key={ep.id}
              ref={isCurrent ? currentEpisodeRef : null}
              onClick={() => onEpisodeSelect(ep.episodeNumber)}
              className={`w-full text-left group transition-all relative ${
                isCurrent
                  ? "bg-[#2b2a42]"
                  : isWatched
                    ? "bg-[#ffbade]/5 hover:bg-[#2b2a42]"
                    : index % 2 === 0 ? "hover:bg-[#2b2a42]" : "bg-white/[0.03] hover:bg-[#2b2a42]"
              } ${ep.isFiller ? "border-l-2 border-l-orange-500" : ""}`}
            >
              {/* Active indicator bar */}
              {isCurrent && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#ffbade]" />
              )}
              <div className="flex items-center py-3 px-3">
                {/* Episode Number */}
                <span
                  className={`shrink-0 w-8 text-center font-semibold text-sm ${
                    isCurrent ? "text-[#ffbade]" : isWatched ? "text-[#ffbade]/60" : "text-[#bbb] group-hover:text-[#ccc]"
                  }`}
                >
                  {ep.episodeNumber}
                </span>

                {/* Episode Title */}
                <div className="flex-1 min-w-0 px-3">
                  <p
                    className={`text-sm truncate leading-relaxed ${
                      isCurrent ? "text-[#ffbade] font-medium" : isWatched ? "text-[#ffbade]/50" : "text-[#ccc] group-hover:text-white"
                    }`}
                  >
                    {ep.title || `Episode ${ep.episodeNumber}`}
                  </p>
                </div>

                {/* Watched Badge */}
                {isWatched && !isCurrent && (
                  <span className="shrink-0 px-1.5 py-0.5 text-[10px] bg-[#ffbade]/10 text-[#ffbade]/60 rounded">
                    Watched
                  </span>
                )}

                {/* Filler Badge */}
                {ep.isFiller && (
                  <span className="shrink-0 px-1.5 py-0.5 text-[10px] bg-orange-500/20 text-orange-400 rounded">
                    Filler
                  </span>
                )}

                {/* Play Icon - only on hover or current */}
                <div
                  className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-all ml-2 ${
                    isCurrent
                      ? "bg-white text-[#201f31]"
                      : "opacity-0 group-hover:opacity-100 bg-white text-[#201f31]"
                  }`}
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
