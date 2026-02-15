"use client";

import { Captions, Mic, Server } from "lucide-react";
import type { ServersData } from "@/app/types";
import { SERVERS } from "@/config/constants";

interface WatchControlsProps {
  type: "sub" | "dub";
  server: string;
  episode: string;
  availableServers: ServersData | null;
  hasDub: boolean;
  onTypeChange: (type: "sub" | "dub") => void;
  onServerChange: (server: string) => void;
}

export default function WatchControls({
  type,
  server,
  availableServers,
  hasDub,
  onTypeChange,
  onServerChange,
}: WatchControlsProps) {
  return (
    <div className="mt-4 bg-[#1a1a1f] p-4 rounded-lg">
      <div className="flex flex-wrap items-center gap-4">
        {/* Sub/Dub Toggle */}
        <div className="flex bg-[#0d0d0f] rounded-lg p-1">
          <button
            onClick={() => onTypeChange("sub")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              type === "sub"
                ? "bg-[#b0e3af]/20 text-[#b0e3af]"
                : "text-[#aaaaaa] hover:text-white"
            }`}
          >
            <Captions className="w-4 h-4" />
            SUB
          </button>
          {hasDub && (
            <button
              onClick={() => onTypeChange("dub")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                type === "dub"
                  ? "bg-[#c9b2ff]/20 text-[#c9b2ff]"
                  : "text-[#aaaaaa] hover:text-white"
              }`}
            >
              <Mic className="w-4 h-4" />
              DUB
            </button>
          )}
        </div>

        {/* Server Select */}
        <div className="flex items-center gap-2">
          <Server className="w-4 h-4 text-[#666666]" />
          <div className="flex flex-wrap gap-1">
            {SERVERS.map((s) => {
              const currentServers = availableServers?.[type] || [];
              const isAvailable = currentServers.some(
                (srv) => srv.name === s.value
              );
              return (
                <button
                  key={s.value}
                  onClick={() => onServerChange(s.value)}
                  disabled={!isAvailable && availableServers !== null}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    server === s.value
                      ? "bg-[#ffbade] text-[#0d0d0f]"
                      : isAvailable || availableServers === null
                      ? "bg-[#0d0d0f] text-[#aaaaaa] hover:text-white hover:bg-[#242428]"
                      : "bg-[#0d0d0f] text-[#444444] cursor-not-allowed opacity-50"
                  }`}
                  title={
                    !isAvailable && availableServers !== null
                      ? "Not available for this episode"
                      : s.label
                  }
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
