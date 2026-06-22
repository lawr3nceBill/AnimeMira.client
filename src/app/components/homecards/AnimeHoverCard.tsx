"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { getAnime } from "@/utils/animeApi";
import type { AnimeDetails } from "@/app/types";
import { Star, Clock, Tv, Calendar, Captions, Mic, Bookmark, BookmarkCheck } from "lucide-react";
import { useWatchlist } from "@/hooks/useWatchlist";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";

interface AnimeHoverCardProps {
  animeId: string;
  children: React.ReactNode;
}

const cache = new Map<string, AnimeDetails>();

export default function AnimeHoverCard({
  animeId,
  children,
}: AnimeHoverCardProps) {
  const [details, setDetails] = useState<AnimeDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const { isInList, toggle } = useWatchlist();
  const [position, setPosition] = useState<"right" | "left">("right");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchDetails = useCallback(async () => {
    if (cache.has(animeId)) {
      setDetails(cache.get(animeId)!);
      return;
    }
    setLoading(true);
    try {
      const result = await getAnime(animeId);
      cache.set(animeId, result);
      setDetails(result);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [animeId]);

  const calculatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const spaceRight = window.innerWidth - rect.right;
    setPosition(spaceRight < 340 ? "left" : "right");
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    timeoutRef.current = setTimeout(() => {
      calculatePosition();
      setVisible(true);
      if (!cache.has(animeId) && !details) {
        fetchDetails();
      }
    }, 400);
  }, [animeId, details, fetchDetails, calculatePosition]);

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    hideTimeoutRef.current = setTimeout(() => {
      setVisible(false);
    }, 200);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}

      {visible && (
        <div
          className={`absolute top-0 z-50 hidden lg:block ${
            position === "right" ? "left-full ml-3" : "right-full mr-3"
          }`}
          onMouseEnter={() => {
            if (hideTimeoutRef.current) {
              clearTimeout(hideTimeoutRef.current);
              hideTimeoutRef.current = null;
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          <div className="w-[320px] bg-[#1a1927] border border-white/10 rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-in fade-in duration-200">
            {loading && !details ? (
              <div className="p-4 text-center text-white/40 text-sm">
                Loading...
              </div>
            ) : details ? (
              <>
                {/* Title */}
                <div className="px-4 pt-4 pb-2">
                  <h4 className="text-sm font-semibold text-white leading-tight line-clamp-2">
                    {details.title}
                  </h4>
                  {details.alternativeTitle && details.alternativeTitle !== details.title && (
                    <p className="text-xs text-white/40 mt-1 line-clamp-1">
                      {details.alternativeTitle}
                    </p>
                  )}
                </div>

                {/* Score & Rating */}
                <div className="px-4 pb-2 flex items-center gap-3">
                  {details.MAL_score && details.MAL_score !== "N/A" && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs font-medium text-yellow-400">
                        {details.MAL_score}
                      </span>
                    </div>
                  )}
                  {details.rating && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-white/10 text-white/60 rounded">
                      {details.rating}
                    </span>
                  )}
                  {details.status && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        details.status === "Finished Airing"
                          ? "bg-green-500/20 text-green-400"
                          : details.status === "Currently Airing"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-white/10 text-white/60"
                      }`}
                    >
                      {details.status}
                    </span>
                  )}
                </div>

                {/* Info Grid */}
                <div className="px-4 pb-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {details.type && (
                    <div className="flex items-center gap-1.5">
                      <Tv className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">{details.type}</span>
                    </div>
                  )}
                  {details.duration && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">{details.duration}</span>
                    </div>
                  )}
                  {details.episodes && (
                    <div className="flex items-center gap-1.5">
                      <Captions className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">Sub: {details.episodes.sub}</span>
                    </div>
                  )}
                  {details.episodes?.dub > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Mic className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">Dub: {details.episodes.dub}</span>
                    </div>
                  )}
                  {details.premiered && (
                    <div className="flex items-center gap-1.5 col-span-2">
                      <Calendar className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">{details.premiered}</span>
                    </div>
                  )}
                </div>

                {/* Genres */}
                {details.genres && details.genres.length > 0 && (
                  <div className="px-4 pb-2 flex flex-wrap gap-1">
                    {details.genres.slice(0, 5).map((genre) => (
                      <span
                        key={genre}
                        className="text-[10px] px-2 py-0.5 bg-[#ffbade]/10 text-[#ffbade] rounded-full"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}

                {/* Synopsis */}
                {details.synopsis && (
                  <div className="px-4 pb-4">
                    <p className="text-xs text-white/40 leading-relaxed">
                      {details.synopsis}
                    </p>
                  </div>
                )}

                {/* Add to List Button */}
                <div className="px-4 pb-3 border-t border-white/5 pt-2 flex items-center justify-between">
                  {details.studios && (
                    <div>
                      <span className="text-[10px] text-white/30">Studio: </span>
                      <span className="text-[10px] text-white/50">{details.studios}</span>
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!user) { router.push("/login"); return; }
                      toggle({
                        animeId,
                        title: details.title,
                        poster: details.poster,
                        type: details.type,
                        episodes: details.episodes,
                      });
                    }}
                    className={`ml-auto flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full transition-colors ${
                      isInList(animeId)
                        ? "bg-[#ffbade]/20 text-[#ffbade]"
                        : "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white"
                    }`}
                    title={isInList(animeId) ? "Remove from list" : "Add to list"}
                  >
                    {isInList(animeId) ? (
                      <><BookmarkCheck className="w-3 h-3" />In List</>
                    ) : (
                      <><Bookmark className="w-3 h-3" />Add to List</>
                    )}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
