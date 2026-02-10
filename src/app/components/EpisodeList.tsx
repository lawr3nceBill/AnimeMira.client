"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Play } from "lucide-react";
import type { Episode } from "@/app/types";

interface EpisodeListProps {
  episodes: Episode[];
  animeId: string;
  currentEpisode?: number;
  type?: "sub" | "dub";
  onEpisodeSelect: (episodeNumber: number) => void;
  maxHeight?: string;
}

const COMPACT_THRESHOLD = 50;
const CHUNK_SIZE = 100;

export default function EpisodeList({
  episodes,
  animeId,
  currentEpisode,
  onEpisodeSelect,
  maxHeight = "500px",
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
      <div className="text-center py-8 text-[#666666] text-sm">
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
              className="w-full bg-[#0d0d0f] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-white placeholder-[#666666] focus:outline-none focus:border-[#ffbade] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!searchQuery || parseInt(searchQuery) < 1 || parseInt(searchQuery) > totalEpisodes}
            className="px-3 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:bg-[#2a2a2e] disabled:cursor-not-allowed text-[#0d0d0f] disabled:text-[#666666] rounded-lg transition-colors"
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
            className="w-full bg-[#0d0d0f] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#ffbade] cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg%20xmlns%3d%22http%3a%2f%2fwww.w3.org%2f2000%2fsvg%22%20width%3d%2224%22%20height%3d%2224%22%20viewBox%3d%220%200%2024%2024%22%20fill%3d%22none%22%20stroke%3d%22%23888888%22%20stroke-width%3d%222%22%20stroke-linecap%3d%22round%22%20stroke-linejoin%3d%22round%22%3e%3cpolyline%20points%3d%226%209%2012%2015%2018%209%22%3e%3c%2fpolyline%3e%3c%2fsvg%3e')] bg-[length:16px] bg-[right_12px_center] bg-no-repeat"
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
          className="overflow-y-auto scrollbar-hide"
          style={{ maxHeight }}
        >
          {/* compact grid 1-100 */}
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
            {filteredEpisodes.map((ep) => {
              const isCurrent = ep.episodeNumber === currentEpisode;
              const isWatched = watchedEpisodes.has(ep.episodeNumber);
              return (
                <button
                  key={ep.id}
                  ref={isCurrent ? currentEpisodeRef : null}
                  onClick={() => onEpisodeSelect(ep.episodeNumber)}
                  className={`h-10 flex items-center justify-center text-sm font-medium rounded-md transition-all ${
                    isCurrent
                      ? "bg-[#ffbade]/20 text-[#ffbade] border border-[#ffbade]/50"
                      : isWatched
                        ? "bg-[#ffbade]/8 text-[#ffbade]/70 border border-[#ffbade]/20 hover:text-white hover:bg-[#242428] hover:border-[#ffbade]/50"
                        : "bg-[#0d0d0f] text-[#888888] hover:text-white hover:bg-[#242428] border border-[#2a2a2e] hover:border-[#ffbade]/50"
                  } ${ep.isFiller ? "border-l-2 border-l-orange-500" : ""}`}
                  title={ep.title ? `Ep ${ep.episodeNumber}: ${ep.title}${ep.isFiller ? " (Filler)" : ""}${isWatched ? " (Watched)" : ""}` : `Episode ${ep.episodeNumber}${ep.isFiller ? " (Filler)" : ""}${isWatched ? " (Watched)" : ""}`}
                >
                  {ep.episodeNumber}
                </button>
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
              className="w-full bg-[#0d0d0f] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-white placeholder-[#666666] focus:outline-none focus:border-[#ffbade] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!searchQuery || parseInt(searchQuery) < 1 || parseInt(searchQuery) > totalEpisodes}
            className="px-3 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:bg-[#2a2a2e] disabled:cursor-not-allowed text-[#0d0d0f] disabled:text-[#666666] rounded-lg transition-colors"
            title="Go to episode"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Episode List */}
      <div
        ref={episodeListRef}
        className="space-y-1 overflow-y-auto scrollbar-hide"
        style={{ maxHeight }}
      >
        {episodes.map((ep) => {
          const isCurrent = ep.episodeNumber === currentEpisode;
          const isWatched = watchedEpisodes.has(ep.episodeNumber);
          return (
            <button
              key={ep.id}
              ref={isCurrent ? currentEpisodeRef : null}
              onClick={() => onEpisodeSelect(ep.episodeNumber)}
              className={`w-full text-left group rounded-md transition-all px-3 py-2 ${
                isCurrent
                  ? "bg-[#ffbade]/10 border border-[#ffbade]/30"
                  : isWatched
                    ? "bg-[#ffbade]/5 border border-[#ffbade]/15 hover:bg-[#1a1a1f] hover:border-[#2a2a2e]"
                    : "bg-[#0d0d0f] hover:bg-[#1a1a1f] border border-transparent hover:border-[#2a2a2e]"
              } ${ep.isFiller ? "border-l-2 border-l-orange-500" : ""}`}
            >
              <div className="flex items-center gap-3">
                {/* Episode Number */}
                <span
                  className={`shrink-0 w-8 text-center font-semibold text-sm ${
                    isCurrent ? "text-[#ffbade]" : isWatched ? "text-[#ffbade]/60" : "text-[#666666] group-hover:text-[#888888]"
                  }`}
                >
                  {ep.episodeNumber}
                </span>

                {/* Episode Title */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm truncate ${
                      isCurrent ? "text-[#ffbade] font-medium" : isWatched ? "text-[#ffbade]/50" : "text-[#aaaaaa] group-hover:text-white"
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
                  className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isCurrent
                      ? "bg-[#ffbade] text-[#0d0d0f]"
                      : "opacity-0 group-hover:opacity-100 bg-[#2a2a2e] text-[#aaaaaa]"
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
