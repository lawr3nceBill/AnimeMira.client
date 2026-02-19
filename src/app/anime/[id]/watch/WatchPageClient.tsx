"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Loader2,
  Captions,
  Mic,
  Home,
  ChevronRight,
  Maximize2,
  Minimize2,
  SkipForward,
  Play,
  FastForward,
} from "lucide-react";
import EpisodeList from "@/app/components/EpisodeList";
import Player from "@/app/components/player/Player";
import ScheduleCountdown from "@/app/components/watch/ScheduleCountdown";
import RecommendedAnime from "@/app/components/watch/RecommendedAnime";
import WatchCharacters from "@/app/components/watch/WatchCharacters";
import ExpandableSynopsis from "@/app/components/ExpandableSynopsis";
import { apiFetch } from "@/utils/api";
import { env } from "@/config/env";
import { SERVERS } from "@/config/constants";
import type {
  StreamData,
  StreamApiResponse,
  Episode,
  ServersData,
  ServersApiResponse,
  EpisodesApiResponse,
  AnimeDetails,
} from "@/app/types";

interface WatchPageClientProps {
  animeId: string;
  initialAnimeInfo: AnimeDetails | null;
}

function IconToggle({
  icon: Icon,
  label,
  enabled,
  onToggle,
}: {
  icon: React.ElementType;
  label: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      title={`${label}: ${enabled ? "On" : "Off"}`}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors select-none ${
        enabled
          ? "text-[#ffbade] bg-[#ffbade]/10 hover:bg-[#ffbade]/20"
          : "text-[#555] hover:text-[#888] hover:bg-white/[0.04]"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

export default function WatchPageClient({
  animeId,
  initialAnimeInfo,
}: WatchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const episode = searchParams.get("ep") || "1";
  const [type, setType] = useState<"sub" | "dub">(() => {
    const param = searchParams.get("type");
    return param === "dub" ? "dub" : "sub";
  });
  const [server, setServer] = useState(searchParams.get("server") || "hd-2");
  const [streamData, setStreamData] = useState<StreamData | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [availableServers, setAvailableServers] = useState<ServersData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [megaplayEpisodeId, setMegaplayEpisodeId] = useState<string | null>(
    null
  );
  const [animeInfo, setAnimeInfo] = useState<AnimeDetails | null>(
    initialAnimeInfo
  );

  const [autoPlay, setAutoPlay] = useState(true);
  const [autoNext, setAutoNext] = useState(true);
  const [autoSkip, setAutoSkip] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("playerToggles");
    if (stored) {
      try {
        const p = JSON.parse(stored);
        if (typeof p.autoPlay === "boolean") setAutoPlay(p.autoPlay);
        if (typeof p.autoNext === "boolean") setAutoNext(p.autoNext);
        if (typeof p.autoSkip === "boolean") setAutoSkip(p.autoSkip);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "playerToggles",
      JSON.stringify({ autoPlay, autoNext, autoSkip })
    );
  }, [autoPlay, autoNext, autoSkip]);

  /* ── data fetches ──────────────────────────────── */
  useEffect(() => {
    apiFetch<EpisodesApiResponse>(`/episodes/${animeId}`)
      .then((d) => {
        if (d.success && d.data) setEpisodes(d.data);
      })
      .catch(console.error);
  }, [animeId]);

  useEffect(() => {
    if (initialAnimeInfo) return;
    apiFetch<{ success: boolean; data: AnimeDetails }>(`/anime/${animeId}`)
      .then((d) => {
        if (d.success && d.data) setAnimeInfo(d.data);
      })
      .catch(console.error);
  }, [animeId, initialAnimeInfo]);

  useEffect(() => {
    setAvailableServers(null);
    const episodeNum = parseInt(episode);
    const epData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!epData) return;
    const epMatch = epData.id.match(/[?&]ep=(\d+)/);
    setMegaplayEpisodeId(epMatch ? epMatch[1] : null);
    apiFetch<ServersApiResponse>(
      `/servers/${encodeURIComponent(epData.id)}`
    )
      .then((d) => {
        if (d.success && d.data) {
          setAvailableServers(d.data);
          const hasDub2 =
            animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
          if (type === "dub" && !hasDub2) setType("sub");
        }
      })
      .catch(console.error);
  }, [episodes, episode, type, animeInfo?.episodes?.dub]);

  useEffect(() => {
    if (server === "megaplay") {
      setLoading(false);
      setStreamData(null);
      return;
    }
    const episodeNum = parseInt(episode);
    const hasDub2 =
      animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
    if (type === "dub" && !hasDub2) return;
    const epData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!epData && episodes.length > 0) {
      setLoading(false);
      return;
    }
    if (episodes.length === 0) return;
    setLoading(true);
    const streamId = epData?.id || `${animeId}::ep=${episode}`;
    apiFetch<StreamApiResponse>(
      `/stream?id=${encodeURIComponent(streamId)}&type=${type}&server=${server}`
    )
      .then((d) => setStreamData(d.success && d.data ? d.data : null))
      .catch(() => setStreamData(null))
      .finally(() => setLoading(false));
  }, [animeId, episode, episodes, type, server, animeInfo?.episodes?.dub]);

  /* ── handlers ──────────────────────────────────── */
  const handleEpisodeChange = useCallback(
    (n: number) =>
      router.push(
        `/anime/${animeId}/watch?ep=${n}&type=${type}&server=${server}`
      ),
    [animeId, type, server, router]
  );
  const handleTypeChange = useCallback(
    (t: "sub" | "dub") => {
      setType(t);
      router.push(
        `/anime/${animeId}/watch?ep=${episode}&type=${t}&server=${server}`
      );
    },
    [animeId, episode, server, router]
  );
  const handleServerChange = useCallback((s: string) => setServer(s), []);
  const handlePlayNext = useCallback(
    (epId: string) => handleEpisodeChange(parseInt(epId)),
    [handleEpisodeChange]
  );

  /* ── derived ───────────────────────────────────── */
  const filteredSubtitles = useMemo(
    () => streamData?.tracks.filter((t) => t.kind === "captions") || [],
    [streamData]
  );
  const playerAnimeInfo = useMemo(
    () => ({
      id: animeId,
      data_id: animeInfo?.id || animeId,
      poster: animeInfo?.poster || "",
      title: animeInfo?.title || "",
      japanese_title: animeInfo?.alternativeTitle,
      adultContent: animeInfo?.rating?.includes("R+"),
    }),
    [animeId, animeInfo]
  );
  const hasDub = !!(
    animeInfo?.episodes?.dub &&
    parseInt(episode) <= animeInfo.episodes.dub
  );
  const currentEp = parseInt(episode);
  const hasPrev = currentEp > 1;
  const hasNext = episodes.length > 0 && currentEp < episodes.length;

  /* ============================================================
   *  RENDER — Anipaca desktop layout (3 columns):
   *
   *  ┌── 300px ──┐┌───────── center ──────────┐┌── ~25% ──┐
   *  │ Episodes  ││ Player                     ││ Poster   │
   *  │ (list)    ││ Controls bar               ││ Title    │
   *  │           ││ SUB: [HD-2] [HD-3]         ││ Stats    │
   *  │           ││ DUB: [HD-2] [HD-3]         ││ Synopsis │
   *  │           ││ Schedule countdown          ││ Genres   │
   *  │           ││ More Seasons                ││          │
   *  └───────────┘└────────────────────────────┘└──────────┘
   *
   *  "Expand" hides right column, player goes wider.
   *  Below xl: single column (episodes move below servers).
   * ============================================================ */
  return (
    <div className="min-h-screen bg-[#201f31]">
      {/* ── blurred cover ──────────────────────── */}
      <div className="relative">
        {animeInfo?.poster && (
          <div className="absolute inset-0 h-[340px] overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center blur-2xl scale-110 opacity-30"
              style={{ backgroundImage: `url(${animeInfo.poster})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#201f31]/60 to-[#201f31]" />
          </div>
        )}

        <div className="relative z-10 w-full px-4 max-w-none mx-auto md:w-[calc(100%-40px)] md:px-0 lg:w-[calc(100%-80px)] xl:w-[calc(100%-160px)]">
          {/* ── breadcrumb ──────────────────────── */}
          <nav className="flex items-center gap-1.5 text-sm pt-4 pb-3">
            <Link
              href="/"
              className="text-[#aaaaaa] hover:text-white transition-colors flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-white/20" />
            <span className="text-[#aaaaaa]">{animeInfo?.type || "TV"}</span>
            <ChevronRight className="w-3 h-3 text-white/20" />
            <Link
              href={`/anime/${animeId}`}
              className="text-[#aaaaaa] hover:text-white transition-colors max-w-[200px] truncate"
            >
              {animeInfo?.title || animeId}
            </Link>
          </nav>

          {/* ═══════════════════════════════════════
           *  3-COLUMN WRAPPER (desktop)
           * ═══════════════════════════════════════ */}
          <div className="xl:flex xl:gap-0">
            {/* ── LEFT: EPISODE LIST (xl only, 300px) ── */}
            <div className="hidden xl:block w-[300px] shrink-0 bg-[#191826] rounded-l-lg">
              <div className="pt-3 pb-1">
                <h3 className="font-semibold text-white text-sm mb-2 px-4">
                  List of Episodes{" "}
                  {episodes.length > 0 && (
                    <span className="text-[#aaaaaa] font-normal">
                      ({episodes.length})
                    </span>
                  )}
                </h3>
                <div className="pl-3 pr-3">
                  <EpisodeList
                    episodes={episodes}
                    animeId={animeId}
                    currentEpisode={currentEp}
                    type={type}
                    onEpisodeSelect={handleEpisodeChange}
                  />
                </div>
              </div>
            </div>

            {/* ── CENTER + RIGHT wrapper ─────────── */}
            <div className="xl:flex-1 xl:min-w-0">
              <div className="relative">
                {/* ── CENTER COLUMN (player area) ── */}
                <div
                  className={
                    expanded
                      ? "w-full"
                      : "w-full xl:w-[75%] xl:pr-5"
                  }
                >
                  {/* 1. VIDEO PLAYER */}
                  <div className="bg-black rounded-t-lg xl:rounded-tl-none overflow-hidden relative">
                    {loading && (
                      <div className="absolute inset-0 bg-[#1a1927] flex items-center justify-center z-50 aspect-video">
                        <div className="text-center">
                          <Loader2 className="w-8 h-8 animate-spin text-[#ffbade] mx-auto mb-3" />
                          <p className="text-[#aaaaaa] text-sm">
                            Loading stream...
                          </p>
                        </div>
                      </div>
                    )}

                    {server === "megaplay" && megaplayEpisodeId ? (
                      <div className="relative aspect-video">
                        <iframe
                          src={`${env.megaplayUrl}/${megaplayEpisodeId}/${type}`}
                          className="w-full h-full"
                          frameBorder="0"
                          scrolling="no"
                          allowFullScreen
                          allow="autoplay; fullscreen"
                        />
                      </div>
                    ) : streamData?.link ? (
                      <div className="relative aspect-video">
                        <Player
                          streamUrl={streamData.link.file}
                          subtitles={filteredSubtitles}
                          thumbnail={streamData.thumbnail}
                          intro={streamData.intro}
                          outro={streamData.outro}
                          autoSkipIntro={autoSkip}
                          autoPlay={autoPlay}
                          autoNext={autoNext}
                          episodeId={episode}
                          episodes={episodes}
                          playNext={handlePlayNext}
                          animeInfo={playerAnimeInfo}
                          episodeNum={episode}
                          referer={streamData.referer}
                        />
                      </div>
                    ) : server === "megaplay" && !megaplayEpisodeId ? (
                      <div className="aspect-video flex items-center justify-center bg-[#1a1927]">
                        <Loader2 className="w-8 h-8 animate-spin text-[#ffbade]" />
                      </div>
                    ) : (
                      <div className="aspect-video flex items-center justify-center bg-[#1a1927]">
                        <div className="text-center">
                          <p className="text-[#aaaaaa]">
                            No video source available
                          </p>
                          <p className="text-sm text-white/30 mt-1">
                            Try a different server
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. CONTROLS BAR */}
                  <div className="bg-[#11101a] px-3 py-1.5">
                    <div className="flex items-center justify-center xl:justify-start gap-1 flex-wrap">
                      <button
                        onClick={() => setExpanded((v) => !v)}
                        className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#aaaaaa] hover:text-white hover:bg-white/[0.06] transition-colors"
                      >
                        {expanded ? (
                          <Minimize2 className="w-3.5 h-3.5" />
                        ) : (
                          <Maximize2 className="w-3.5 h-3.5" />
                        )}
                        Expand
                      </button>
                      <div className="hidden xl:block w-px h-4 bg-white/10 mx-1" />
                      <IconToggle
                        icon={Play}
                        label="Auto Play"
                        enabled={autoPlay}
                        onToggle={() => setAutoPlay((v) => !v)}
                      />
                      <IconToggle
                        icon={SkipForward}
                        label="Auto Next"
                        enabled={autoNext}
                        onToggle={() => setAutoNext((v) => !v)}
                      />
                      <IconToggle
                        icon={FastForward}
                        label="Auto Skip"
                        enabled={autoSkip}
                        onToggle={() => setAutoSkip((v) => !v)}
                      />
                    </div>
                    {(hasPrev || hasNext) && (
                      <div className="flex items-center justify-center xl:justify-start gap-2 mt-1.5 pt-1.5 border-t border-white/[0.06]">
                        {hasPrev && (
                          <button
                            onClick={() => handleEpisodeChange(currentEp - 1)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#aaaaaa] hover:text-white bg-white/[0.06] hover:bg-white/[0.1] rounded-md transition-colors"
                          >
                            <SkipForward className="w-3.5 h-3.5 rotate-180" />
                            Prev
                          </button>
                        )}
                        {hasNext && (
                          <button
                            onClick={() => handleEpisodeChange(currentEp + 1)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-md transition-colors"
                          >
                            Next
                            <SkipForward className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 3. SERVER SELECTION */}
                  <div className="mt-3 bg-[#2b2a3e] rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#33324a] text-xs text-[#aaaaaa]">
                      <strong className="text-white">
                        Currently watching{" "}
                        <span className="text-[#ffbade]">
                          Episode {episode}
                        </span>
                      </strong>{" "}
                      &mdash; Click on the servers manually in case of error.
                    </div>
                    {/* SUB row */}
                    <div className="flex items-center gap-3 px-4 py-3 border-t border-white/[0.06]">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#b0e3af] shrink-0 w-12">
                        <Captions className="w-4 h-4" /> SUB:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SERVERS.map((s) => {
                          const subs = availableServers?.sub || [];
                          const isAvailable = subs.some(
                            (sv) => sv.name === s.value
                          );
                          const isActive =
                            type === "sub" && server === s.value;
                          return (
                            <button
                              key={`sub-${s.value}`}
                              onClick={() => {
                                handleTypeChange("sub");
                                handleServerChange(s.value);
                              }}
                              disabled={
                                !isAvailable && availableServers !== null
                              }
                              className={`px-4 py-1.5 text-xs font-medium rounded transition-colors ${
                                isActive
                                  ? "bg-[#ffbade] text-[#111]"
                                  : isAvailable || availableServers === null
                                  ? "bg-white/[0.06] text-[#aaaaaa] hover:text-white hover:bg-white/[0.1]"
                                  : "bg-white/[0.03] text-[#444] cursor-not-allowed"
                              }`}
                            >
                              {s.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {/* DUB row */}
                    {hasDub && (
                      <div className="flex items-center gap-3 px-4 py-3 border-t border-white/[0.06]">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#B9E7FF] shrink-0 w-12">
                          <Mic className="w-4 h-4" /> DUB:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {SERVERS.map((s) => {
                            const dubs = availableServers?.dub || [];
                            const isAvailable = dubs.some(
                              (sv) => sv.name === s.value
                            );
                            const isActive =
                              type === "dub" && server === s.value;
                            return (
                              <button
                                key={`dub-${s.value}`}
                                onClick={() => {
                                  handleTypeChange("dub");
                                  handleServerChange(s.value);
                                }}
                                disabled={
                                  !isAvailable && availableServers !== null
                                }
                                className={`px-4 py-1.5 text-xs font-medium rounded transition-colors ${
                                  isActive
                                    ? "bg-[#ffbade] text-[#111]"
                                    : isAvailable || availableServers === null
                                    ? "bg-white/[0.06] text-[#aaaaaa] hover:text-white hover:bg-white/[0.1]"
                                    : "bg-white/[0.03] text-[#444] cursor-not-allowed"
                                }`}
                              >
                                {s.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4. SCHEDULE COUNTDOWN */}
                  <ScheduleCountdown animeId={animeId} />

                  {/* 5. MORE SEASONS */}
                  {animeInfo?.moreSeasons &&
                    animeInfo.moreSeasons.length > 1 && (
                      <div className="mt-4 bg-[#2b2a3e] rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-white mb-3">
                          Watch more seasons of this anime
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {animeInfo.moreSeasons.map((season) => (
                            <button
                              key={season.id}
                              onClick={() =>
                                router.push(
                                  `/anime/${season.id}/watch?ep=1&type=${type}`
                                )
                              }
                              className={`relative overflow-hidden w-[140px] h-[60px] rounded-lg text-sm font-medium transition-all flex items-center justify-center ${
                                season.isActive
                                  ? "ring-2 ring-[#ffbade]"
                                  : "hover:ring-2 hover:ring-[#ffbade]/50"
                              }`}
                              title={season.title}
                            >
                              {season.poster && (
                                <Image
                                  src={season.poster}
                                  alt={season.title}
                                  fill
                                  className="object-cover blur-sm brightness-50"
                                />
                              )}
                              <span className="relative z-10 text-white text-center text-xs line-clamp-2 px-2">
                                {season.alternativeTitle || season.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
                {/* ── end center column ── */}

                {/* ── RIGHT: ANIME DETAIL (xl only, hidden when expanded) ── */}
                {!expanded && animeInfo && (
                  <div className="hidden xl:block absolute right-0 top-0 w-[25%]">
                    <div className="sticky top-20 pl-1">
                      <div className="relative w-[120px] aspect-[2/3] rounded-lg overflow-hidden mb-4">
                        <Image
                          src={animeInfo.poster}
                          alt={animeInfo.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h2 className="text-xl font-semibold text-white mb-2">
                        <Link
                          href={`/anime/${animeId}`}
                          className="hover:text-[#ffbade] transition-colors"
                        >
                          {animeInfo.title}
                        </Link>
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {animeInfo.rating && (
                          <span className="px-2 py-0.5 bg-white/10 text-[#aaaaaa] text-xs rounded font-medium">
                            {animeInfo.rating}
                          </span>
                        )}
                        {animeInfo.MAL_score &&
                          animeInfo.MAL_score !== "N/A" && (
                            <span className="px-2 py-0.5 bg-[#ffbade]/20 text-[#ffbade] text-xs rounded font-medium">
                              MAL {animeInfo.MAL_score}
                            </span>
                          )}
                        {animeInfo.episodes?.sub > 0 && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-[#b0e3af]/15 text-[#b0e3af] text-xs rounded font-medium">
                            <Captions className="w-3 h-3" />
                            {animeInfo.episodes.sub}
                          </span>
                        )}
                        {animeInfo.episodes?.dub > 0 && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-[#B9E7FF]/15 text-[#B9E7FF] text-xs rounded font-medium">
                            <Mic className="w-3 h-3" />
                            {animeInfo.episodes.dub}
                          </span>
                        )}
                      </div>
                      <div className="mb-3">
                        <ExpandableSynopsis
                          synopsis={animeInfo.synopsis}
                          seoText={`Amira is the best site to watch ${animeInfo.title} SUB online${animeInfo.episodes.dub > 0 ? `, or you can even watch ${animeInfo.title} DUB in HD quality` : ""}.${animeInfo.studios ? ` You can also find ${animeInfo.studios} anime on Amira website.` : ""}`}
                          textClassName="text-sm text-[#888888] leading-relaxed"
                          seoClassName="text-xs text-[#666666] leading-relaxed mt-2"
                        />
                      </div>
                      <Link
                        href={`/anime/${animeId}`}
                        className="inline-block px-4 py-2 text-xs font-medium bg-white/10 text-white hover:bg-white/20 rounded-md transition-colors"
                      >
                        View detail
                      </Link>
                      {animeInfo.genres && animeInfo.genres.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {animeInfo.genres.map((g) => (
                            <span
                              key={g}
                              className="px-2 py-0.5 bg-white/[0.06] text-[#888888] text-xs rounded"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* ── end 3-column layout ── */}

          {/* ═══════════════════════════════════════
           *  MOBILE EPISODE LIST (below servers, hidden on xl)
           * ═══════════════════════════════════════ */}
          <div className="xl:hidden mt-4 bg-[#2b2a3e] rounded-lg p-4">
            <h3 className="font-semibold text-white mb-3">
              List of Episodes{" "}
              {episodes.length > 0 && (
                <span className="text-[#aaaaaa] font-normal text-sm">
                  ({episodes.length})
                </span>
              )}
            </h3>
            <EpisodeList
              episodes={episodes}
              animeId={animeId}
              currentEpisode={currentEp}
              type={type}
              onEpisodeSelect={handleEpisodeChange}
            />
          </div>

          {/* ═══════════════════════════════════════
           *  MOBILE ANIME INFO (horizontal card, hidden on xl)
           * ═══════════════════════════════════════ */}
          {animeInfo && (
            <div className="xl:hidden mt-4 bg-[#2b2a3e] rounded-lg p-5">
              <div className="flex gap-4">
                <Link href={`/anime/${animeId}`} className="shrink-0">
                  <div className="relative w-[80px] aspect-[2/3] rounded-lg overflow-hidden">
                    <Image
                      src={animeInfo.poster}
                      alt={animeInfo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold text-white mb-1">
                    <Link
                      href={`/anime/${animeId}`}
                      className="hover:text-[#ffbade] transition-colors"
                    >
                      {animeInfo.title}
                    </Link>
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {animeInfo.rating && (
                      <span className="px-2 py-0.5 bg-white/10 text-[#aaaaaa] text-xs rounded">
                        {animeInfo.rating}
                      </span>
                    )}
                    {animeInfo.episodes?.sub > 0 && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-[#b0e3af]/15 text-[#b0e3af] text-xs rounded">
                        <Captions className="w-3 h-3" />
                        {animeInfo.episodes.sub}
                      </span>
                    )}
                    {animeInfo.episodes?.dub > 0 && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-[#B9E7FF]/15 text-[#B9E7FF] text-xs rounded">
                        <Mic className="w-3 h-3" />
                        {animeInfo.episodes.dub}
                      </span>
                    )}
                  </div>
                  <div className="mb-2">
                    <ExpandableSynopsis
                      synopsis={animeInfo.synopsis}
                      seoText={`Amira is the best site to watch ${animeInfo.title} SUB online${animeInfo.episodes.dub > 0 ? `, or you can even watch ${animeInfo.title} DUB in HD quality` : ""}.${animeInfo.studios ? ` You can also find ${animeInfo.studios} anime on Amira website.` : ""}`}
                      textClassName="text-sm text-[#888888]"
                      seoClassName="text-xs text-[#666666] leading-relaxed mt-2"
                    />
                  </div>
                  <Link
                    href={`/anime/${animeId}`}
                    className="inline-block px-3 py-1.5 text-xs font-medium bg-white/10 text-white hover:bg-white/20 rounded-md transition-colors"
                  >
                    View detail
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════
           *  BOTTOM SECTIONS (full width)
           * ═══════════════════════════════════════ */}
          <WatchCharacters animeId={animeId} />

          {animeInfo?.recommended && (
            <RecommendedAnime anime={animeInfo.recommended} />
          )}

          <div className="h-12" />
        </div>
      </div>
    </div>
  );
}
