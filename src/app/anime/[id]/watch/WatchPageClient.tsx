"use client";

import { useState, useEffect, useCallback } from "react";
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
} from "lucide-react";
import EpisodeList from "@/app/components/EpisodeList";
import ScheduleCountdown from "@/app/components/watch/ScheduleCountdown";
import RecommendedAnime from "@/app/components/watch/RecommendedAnime";
import WatchCharacters from "@/app/components/watch/WatchCharacters";
import Comments from "@/app/components/watch/Comments";
import ExpandableSynopsis from "@/app/components/ExpandableSynopsis";
import Player from "@/app/components/player/Player";
import { getAnime, getEpisodes, getServers, getSources } from "@/utils/animeApi";
import { getAnixoSources, isAnixoServer, ANIXO_SERVERS } from "@/utils/anixoApi";
import { SERVERS } from "@/config/constants";
import type {
  StreamData,
  Episode,
  ServersData,
  ServerInfo,
  AnimeDetails,
} from "@/app/types";

interface WatchPageClientProps {
  animeId: string;
  initialAnimeInfo: AnimeDetails | null;
}

export default function WatchPageClient({
  animeId,
  initialAnimeInfo,
}: WatchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const episode = searchParams.get("ep") || "1";
  const [type, setType] = useState<"sub" | "dub" | "hsub">(() => {
    const param = searchParams.get("type");
    return param === "dub" || param === "hsub" ? param : "sub";
  });
  // Server is NOT in the URL — it's a transient playback choice (hosts go down,
  // and per-server URLs hurt sharing/SEO). Default to megaplay (anixo m3u8 →
  // custom player); a legacy ?server= param is still honored for old links,
  // otherwise the user's last pick is restored from localStorage (see below).
  const [server, setServer] = useState(() => {
    const param = searchParams.get("server");
    return param && SERVERS.some((s) => s.value === param) ? param : "megaplay";
  });
  const [streamData, setStreamData] = useState<StreamData | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [availableServers, setAvailableServers] = useState<ServersData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [animeInfo, setAnimeInfo] = useState<AnimeDetails | null>(
    initialAnimeInfo
  );

  const [expanded, setExpanded] = useState(false);

  // Restore the remembered server on mount (unless a legacy ?server= was given).
  useEffect(() => {
    if (searchParams.get("server")) return;
    const saved = localStorage.getItem("preferredServer");
    if (saved && SERVERS.some((s) => s.value === saved)) setServer(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── data fetches ──────────────────────────────── */
  useEffect(() => {
    getEpisodes(animeId).then(setEpisodes).catch(console.error);
  }, [animeId]);

  useEffect(() => {
    if (initialAnimeInfo) return;
    getAnime(animeId).then(setAnimeInfo).catch(console.error);
  }, [animeId, initialAnimeInfo]);

  useEffect(() => {
    setAvailableServers(null);
    const episodeNum = parseInt(episode);
    const epData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!epData) return;
    getServers(animeId, episodeNum)
      .then((raw) => {
        // The anixo (MegaPlay) servers aren't in hianime's server list — append
        // them optimistically: always for sub, and for dub only when hianime
        // reports dub too (so the DUB row doesn't appear for sub-only anime).
        // If MegaPlay lacks the episode, the source load fails and the UI shows
        // "No video source available".
        const anixoEntries = (
          category: "sub" | "dub",
          offset: number
        ): ServerInfo[] =>
          ANIXO_SERVERS.map((name, i) => ({
            index: offset + i,
            type: category,
            id: offset + i,
            name,
          }));
        const d: ServersData = {
          ...raw,
          sub: [...raw.sub, ...anixoEntries("sub", raw.sub.length)],
          dub:
            raw.dub.length > 0
              ? [...raw.dub, ...anixoEntries("dub", raw.dub.length)]
              : raw.dub,
        };
        setAvailableServers(d);
        // If the current category has no servers for this episode, fall back to
        // one that does (sub > hsub > dub). hianime exposes sub/dub/hsub.
        if (d[type].length === 0) {
          const next = (["sub", "hsub", "dub"] as const).find((c) => d[c].length > 0);
          if (next) setType(next);
        }
      })
      .catch(console.error);
  }, [animeId, episodes, episode, type]);

  useEffect(() => {
    const episodeNum = parseInt(episode);
    // If we know this category's server list for the episode and it's empty,
    // skip the fetch (the servers effect will switch us to an available one).
    if (availableServers && availableServers[type].length === 0) return;
    const epData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!epData && episodes.length > 0) {
      setLoading(false);
      return;
    }
    if (episodes.length === 0) return;
    // Anixo servers resolve the anime via AniList title search, so they need
    // the anime info first — keep the loader up until it arrives (the effect
    // reruns when animeInfo loads).
    if (isAnixoServer(server) && !animeInfo?.title) return;
    setLoading(true);

    // Load only the selected server — no auto-fallback. If it fails, the user
    // picks another server manually.
    const load = isAnixoServer(server)
      ? getAnixoSources({
          animeId,
          title: animeInfo?.title ?? "",
          altTitle: animeInfo?.alternativeTitle,
          ep: episodeNum,
          server,
          category: type,
        })
      : getSources(animeId, episodeNum, server, type);
    load
      .then((d) => setStreamData(d))
      .catch(() => setStreamData(null))
      .finally(() => setLoading(false));
  }, [animeId, episode, episodes, type, server, availableServers, animeInfo]);

  /* ── handlers ──────────────────────────────────── */
  const handleEpisodeChange = useCallback(
    (n: number) =>
      router.push(`/anime/${animeId}/watch?ep=${n}&type=${type}`),
    [animeId, type, router]
  );
  const handleTypeChange = useCallback(
    (t: "sub" | "dub" | "hsub") => {
      setType(t);
      router.push(`/anime/${animeId}/watch?ep=${episode}&type=${t}`);
    },
    [animeId, episode, router]
  );
  const handleServerChange = useCallback((s: string) => {
    setServer(s);
    try {
      localStorage.setItem("preferredServer", s);
    } catch {}
  }, []);

  /* ── derived ───────────────────────────────────── */
  // Show each category row when the API returns servers for it this episode.
  // DUB falls back to the detail dub count if servers haven't loaded yet.
  const hasDub =
    (availableServers?.dub?.length ?? 0) > 0 ||
    !!(
      animeInfo?.episodes?.dub &&
      parseInt(episode) <= animeInfo.episodes.dub
    );
  const hasHsub = (availableServers?.hsub?.length ?? 0) > 0;
  const currentEp = parseInt(episode);
  const hasPrev = currentEp > 1;
  const hasNext = episodes.length > 0 && currentEp < episodes.length;

  const renderServerRow = (
    category: "sub" | "dub" | "hsub",
    label: string,
    Icon: React.ElementType,
    color: string
  ) => (
    <div className="flex items-center gap-3 px-4 py-3 border-t border-white/[0.06]">
      <span
        className={`flex items-center gap-1.5 text-xs font-semibold ${color} shrink-0 w-14`}
      >
        <Icon className="w-4 h-4" /> {label}:
      </span>
      <div className="flex flex-wrap gap-1.5">
        {SERVERS.map((s) => {
          const list = availableServers?.[category] || [];
          const isAvailable = list.some((sv) => sv.name === s.value);
          const isActive = type === category && server === s.value;
          return (
            <button
              key={`${category}-${s.value}`}
              onClick={() => {
                handleTypeChange(category);
                handleServerChange(s.value);
              }}
              disabled={!isAvailable && availableServers !== null}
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
  );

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

                    {streamData?.link ? (
                      streamData.link.type === "iframe" ? (
                        // hianime servers are embedded as the host's own player
                        // in an <iframe>. NOTE: no `sandbox` attr — some hosts
                        // detect a sandboxed iframe and refuse to play. The cost
                        // is the embed can navigate the top window; accepted in
                        // exchange for playback.
                        <div className="relative aspect-video">
                          <iframe
                            key={streamData.link.file}
                            src={streamData.link.file}
                            className="absolute inset-0 w-full h-full border-0"
                            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                            allowFullScreen
                            referrerPolicy="origin"
                          />
                        </div>
                      ) : (
                        // m3u8 sources (anixo/MegaPlay) play in the custom
                        // hls.js player, routed through the CORS proxy with the
                        // referer the CDN requires.
                        <div className="relative aspect-video">
                          <Player
                            key={streamData.link.file}
                            streamUrl={streamData.link.file}
                            streamType={streamData.link.type}
                            subtitles={streamData.tracks}
                            intro={streamData.intro}
                            outro={streamData.outro}
                            episodeId={episode}
                            episodes={episodes}
                            playNext={(n) => handleEpisodeChange(parseInt(n))}
                            animeInfo={{
                              id: animeId,
                              data_id: animeId,
                              poster: animeInfo?.poster ?? "",
                              title: animeInfo?.title ?? "",
                            }}
                            episodeNum={episode}
                            referer={streamData.referer}
                            onError={() => setStreamData(null)}
                          />
                        </div>
                      )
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
                    <div className="flex items-center gap-1 flex-wrap">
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
                    </div>
                    {(hasPrev || hasNext) && (
                      <div className="flex items-center gap-2 mt-1.5 pt-1.5 border-t border-white/[0.06]">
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
                    {/* SUB / HSUB / DUB rows */}
                    {renderServerRow("sub", "SUB", Captions, "text-[#b0e3af]")}
                    {hasHsub &&
                      renderServerRow("hsub", "HSUB", Captions, "text-[#f0d58c]")}
                    {hasDub && renderServerRow("dub", "DUB", Mic, "text-[#B9E7FF]")}
                  </div>

                  {/* 4. SCHEDULE COUNTDOWN (sourced from AniList) */}
                  <ScheduleCountdown title={animeInfo?.title ?? ""} />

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
          <WatchCharacters title={animeInfo?.title ?? ""} />

          <Comments animeId={animeId} episode={episode} />

          {animeInfo?.recommended && (
            <RecommendedAnime anime={animeInfo.recommended} />
          )}

          <div className="h-12" />
        </div>
      </div>
    </div>
  );
}
