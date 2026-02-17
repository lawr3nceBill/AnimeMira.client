"use client";

import { Maximize2, Minimize2, SkipForward, Play, FastForward } from "lucide-react";

interface PlayerTogglesProps {
  autoPlay: boolean;
  autoNext: boolean;
  autoSkip: boolean;
  theaterMode: boolean;
  onToggleAutoPlay: () => void;
  onToggleAutoNext: () => void;
  onToggleAutoSkip: () => void;
  onToggleTheater: () => void;
  onPrevEpisode: () => void;
  onNextEpisode: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

function Toggle({
  label,
  enabled,
  onToggle,
}: {
  label: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors select-none"
    >
      <span className="text-[#aaaaaa]">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          enabled ? "bg-[#ffbade]" : "bg-[#444]"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
            enabled ? "translate-x-[18px]" : "translate-x-[3px]"
          }`}
        />
      </span>
    </button>
  );
}

export default function PlayerToggles({
  autoPlay,
  autoNext,
  autoSkip,
  theaterMode,
  onToggleAutoPlay,
  onToggleAutoNext,
  onToggleAutoSkip,
  onToggleTheater,
  onPrevEpisode,
  onNextEpisode,
  hasPrev,
  hasNext,
}: PlayerTogglesProps) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-2 mt-2 bg-[#2b2a3e] rounded-lg px-4 py-2">
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleTheater}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#aaaaaa] hover:text-white hover:bg-[#403f59] transition-colors"
          title={theaterMode ? "Exit Expand" : "Expand"}
        >
          {theaterMode ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
          {theaterMode ? "Collapse" : "Expand"}
        </button>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        <Toggle label="Auto Play" enabled={autoPlay} onToggle={onToggleAutoPlay} />
        <Toggle label="Auto Next" enabled={autoNext} onToggle={onToggleAutoNext} />
        <Toggle label="Auto Skip" enabled={autoSkip} onToggle={onToggleAutoSkip} />
      </div>

      <div className="flex items-center gap-2">
        {hasPrev && (
          <button
            onClick={onPrevEpisode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#aaaaaa] hover:text-white bg-[#201f31] hover:bg-[#403f59] rounded-md transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5 rotate-180" />
            Prev
          </button>
        )}
        {hasNext && (
          <button
            onClick={onNextEpisode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#201f31] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-md transition-colors"
          >
            Next
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
