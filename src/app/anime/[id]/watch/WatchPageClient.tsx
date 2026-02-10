"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Captions,
  Mic,
  Server,
} from "lucide-react";
import EpisodeList from "@/app/components/EpisodeList";
import Player from "@/app/components/player/Player";
import type {
  StreamData,
  StreamApiResponse,
  Episode,
  ServersData,
  ServersApiResponse,
  EpisodesApiResponse,
  AnimeDetails,
} from "@/app/types";

const ALL_SERVERS = [
  // { value: "hd-1", label: "HD-1" },
  { value: "hd-2", label: "HD-2" },
  { value: "hd-3", label: "HD-3" },
  // { value: "megaplay", label: "MegaPlay" },
  // { value: "vidwish", label: "VidWish" },
];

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
  const [type, setType] = useState<"sub" | "dub">(
    (searchParams.get("type") as "sub" | "dub") || "sub"
  );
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

  // Fetch episodes list
  useEffect(() => {
    const fetchEpisodes = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/episodes/${animeId}`
        );
        if (response.ok) {
          const data: EpisodesApiResponse = await response.json();
          if (data.success && data.data) {
            setEpisodes(data.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch episodes:", err);
      }
    };

    fetchEpisodes();
  }, [animeId]);

  // Fetch anime info if not provided
  useEffect(() => {
    if (initialAnimeInfo) return;

    const fetchAnimeInfo = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/anime/${animeId}`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setAnimeInfo(data.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch anime info:", err);
      }
    };

    fetchAnimeInfo();
  }, [animeId, initialAnimeInfo]);

  // Fetch available servers for current episode and extract Megaplay episode ID
  useEffect(() => {
    // Reset servers when episode changes so stale dub availability doesn't show
    setAvailableServers(null);

    const fetchServers = async () => {
      const episodeNum = parseInt(episode);
      const episodeData = episodes.find((ep) => ep.episodeNumber === episodeNum);

      if (!episodeData) return;

      const epMatch = episodeData.id.match(/[?&]ep=(\d+)/);
      if (epMatch) {
        setMegaplayEpisodeId(epMatch[1]);
      } else {
        setMegaplayEpisodeId(null);
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/servers/${encodeURIComponent(episodeData.id)}`
        );
        if (response.ok) {
          const data: ServersApiResponse = await response.json();
          if (data.success && data.data) {
            setAvailableServers(data.data);
            // If currently in dub mode but episode doesn't have dub, switch to sub
            const episodeNum = parseInt(episode);
            const hasDub = animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
            if (type === "dub" && !hasDub) {
              setType("sub");
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch servers:", err);
      }
    };

    fetchServers();
  }, [episodes, episode, type, animeInfo?.episodes?.dub]);

  // Fetch stream data
  useEffect(() => {
    const fetchStream = async () => {
      if (server === "megaplay") {
        setLoading(false);
        setStreamData(null);
        return;
      }

      // Skip fetching if trying to get dub for an episode that doesn't have dub
      const episodeNum = parseInt(episode);
      const hasDub = animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
      if (type === "dub" && !hasDub) {
        return;
      }

      try {
        setLoading(true);

        const episodeNum = parseInt(episode);
        const episodeData = episodes.find(
          (ep) => ep.episodeNumber === episodeNum
        );

        if (!episodeData && episodes.length > 0) {
          throw new Error(`Episode ${episode} not found`);
        }

        if (episodes.length === 0) {
          return;
        }

        const streamId = episodeData?.id || `${animeId}::ep=${episode}`;

        const url = `${process.env.NEXT_PUBLIC_API_URL}/stream?id=${encodeURIComponent(
          streamId
        )}&type=${type}&server=${server}`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: StreamApiResponse = await response.json();

        if (data.success && data.data) {
          setStreamData(data.data);
        } else {
          throw new Error("Failed to get stream data");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setStreamData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStream();
  }, [animeId, episode, episodes, type, server, animeInfo?.episodes?.dub]);

  const handleEpisodeChange = useCallback((newEpisode: number) => {
    router.push(
      `/anime/${animeId}/watch?ep=${newEpisode}&type=${type}&server=${server}`
    );
  }, [animeId, type, server, router]);

  const handleTypeChange = useCallback((newType: "sub" | "dub") => {
    setType(newType);
    router.push(
      `/anime/${animeId}/watch?ep=${episode}&type=${newType}&server=${server}`
    );
  }, [animeId, episode, server, router]);

  const handleServerChange = useCallback((newServer: string) => {
    setServer(newServer);
  }, []);

  // Memoize Player props to prevent unnecessary re-renders
  const filteredSubtitles = useMemo(
    () => streamData?.tracks.filter((track) => track.kind === "captions") || [],
    [streamData]
  );

  const playerAnimeInfo = useMemo(
    () => ({
      id: animeId,
      data_id: animeInfo?.id,
      poster: animeInfo?.poster || "",
      title: animeInfo?.title || "",
      japanese_title: animeInfo?.alternativeTitle,
      adultContent: animeInfo?.rating?.includes("R+"),
    }),
    [animeId, animeInfo]
  );

  const handlePlayNext = useCallback(
    (epId: string) => handleEpisodeChange(parseInt(epId)),
    [handleEpisodeChange]
  );

  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      {/* Top Bar */}
      <div className="bg-[#1a1a1f] border-b border-[#2a2a2e]">
        <div className="max-w-[1400px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <button
              onClick={() => router.push(`/anime/${animeId}`)}
              className="flex items-center gap-2 text-[#aaaaaa] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back to Details</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Anime Info Card - Left Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            {animeInfo && (
              <div className="bg-[#1a1a1f] rounded-lg p-4 sticky top-20">
                {/* Poster */}
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-4">
                  <Image
                    src={animeInfo.poster}
                    alt={animeInfo.title}
                    fill
                    className="object-cover"
                  />
                </div>
                {/* Info */}
                <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                  {animeInfo.title}
                </h3>
                {animeInfo.alternativeTitle && (
                  <p className="text-[#888888] text-xs mb-2 line-clamp-1">
                    {animeInfo.alternativeTitle}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5 text-xs mb-3">
                  {animeInfo.MAL_score && animeInfo.MAL_score !== "N/A" && (
                    <span className="px-2 py-1 bg-[#ffbade]/20 text-[#ffbade] rounded font-medium">
                      MAL {animeInfo.MAL_score}
                    </span>
                  )}
                  <span className="px-1.5 py-1 bg-[#0d0d0f] text-[#aaaaaa] rounded text-xs">
                    {animeInfo.type}
                  </span>
                  <span className="px-1.5 py-1 bg-[#0d0d0f] text-[#aaaaaa] rounded text-xs">
                    {animeInfo.status}
                  </span>
                </div>
                {/* Synopsis */}
                <p className="text-[#aaaaaa] text-xs leading-relaxed line-clamp-6 mb-2">
                  {animeInfo.synopsis}
                </p>
                <button
                  onClick={() => router.push(`/anime/${animeId}`)}
                  className="text-[#ffbade] text-xs hover:underline"
                >
                  Read more
                </button>
                {/* Genres */}
                {animeInfo.genres && animeInfo.genres.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {animeInfo.genres.slice(0, 4).map((genre) => (
                      <span
                        key={genre}
                        className="px-1.5 py-0.5 bg-[#2a2a2e] text-[#888888] text-xs rounded"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Video Player - Center */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            <div className="bg-black rounded-lg overflow-hidden relative">
              {/* Loading Overlay */}
              {loading && (
                <div className="absolute inset-0 bg-[#1a1a1f] flex items-center justify-center z-50 aspect-video">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#ffbade] mx-auto mb-3" />
                    <p className="text-[#aaaaaa]">Loading stream...</p>
                  </div>
                </div>
              )}

              {/* Megaplay iframe player */}
              {server === "megaplay" && megaplayEpisodeId ? (
                <div className="relative aspect-video">
                  <iframe
                    src={`${process.env.NEXT_PUBLIC_MEGAPLAY_URL}/${megaplayEpisodeId}/${type}`}
                    className="w-full h-full"
                    frameBorder="0"
                    scrolling="no"
                    allowFullScreen
                    allow="autoplay; fullscreen"
                  />
                </div>
              ) : streamData && streamData.link ? (
                <div className="relative aspect-video">
                  <Player
                    streamUrl={streamData.link.file}
                    subtitles={filteredSubtitles}
                    thumbnail={streamData.thumbnail}
                    intro={streamData.intro}
                    outro={streamData.outro}
                    autoSkipIntro={true}
                    autoPlay={true}
                    autoNext={true}
                    episodeId={episode}
                    episodes={episodes}
                    playNext={handlePlayNext}
                    animeInfo={playerAnimeInfo}
                    episodeNum={episode}
                    referer={streamData.referer}
                  />
                </div>
              ) : server === "megaplay" && !megaplayEpisodeId ? (
                <div className="aspect-video flex items-center justify-center bg-[#1a1a1f]">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#ffbade] mx-auto mb-3" />
                    <p className="text-[#aaaaaa]">Loading Megaplay...</p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video flex items-center justify-center bg-[#1a1a1f]">
                  <div className="text-center">
                    <p className="text-[#aaaaaa]">No video source available</p>
                    <p className="text-sm text-[#666666] mt-2">
                      Try selecting a different server
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Episode Info */}
            <div className="mt-4 bg-[#1a1a1f] p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-white mb-2">
                Episode {episode}
              </h2>
              <div className="flex items-center gap-3 text-sm text-[#aaaaaa]">
                <span
                  className={`flex items-center gap-1.5 ${
                    type === "sub" ? "text-[#b0e3af]" : "text-[#c9b2ff]"
                  }`}
                >
                  {type === "sub" ? (
                    <Captions className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                  {type.toUpperCase()}
                </span>
                <span className="w-1 h-1 rounded-full bg-[#666666]"></span>
                <span>{streamData?.server || server.toUpperCase()}</span>
                {streamData?.link.type && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[#666666]"></span>
                    <span className="uppercase">{streamData.link.type}</span>
                  </>
                )}
              </div>
            </div>

            {/* Sub/Dub & Server Selection */}
            <div className="mt-4 bg-[#1a1a1f] p-4 rounded-lg">
              <div className="flex flex-wrap items-center gap-4">
                {/* Sub/Dub Toggle */}
                <div className="flex bg-[#0d0d0f] rounded-lg p-1">
                  <button
                    onClick={() => handleTypeChange("sub")}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      type === "sub"
                        ? "bg-[#b0e3af]/20 text-[#b0e3af]"
                        : "text-[#aaaaaa] hover:text-white"
                    }`}
                  >
                    <Captions className="w-4 h-4" />
                    SUB
                  </button>
                  {animeInfo?.episodes?.dub && parseInt(episode) <= animeInfo.episodes.dub && (
                    <button
                      onClick={() => handleTypeChange("dub")}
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
                    {ALL_SERVERS.map((s) => {
                      const currentServers = availableServers?.[type] || [];
                      const isAvailable = currentServers.some(
                        (srv) => srv.name === s.value
                      );
                      return (
                        <button
                          key={s.value}
                          onClick={() => handleServerChange(s.value)}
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

            {/* More Seasons */}
            {animeInfo?.moreSeasons && animeInfo.moreSeasons.length > 1 && (
              <div className="mt-4 bg-[#1a1a1f] p-4 rounded-lg">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Watch More Seasons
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
                      className={`relative overflow-hidden w-[180px] h-[80px] px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center ${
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
                      <span className="relative z-10 text-white text-center line-clamp-2">
                        {season.alternativeTitle || season.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Episode Navigation */}
            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => handleEpisodeChange(parseInt(episode) - 1)}
                disabled={parseInt(episode) <= 1}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#1a1a1f] hover:bg-[#242428] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg border border-[#2a2a2e] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <span className="text-[#aaaaaa] font-medium">
                Episode {episode}
              </span>

              <button
                onClick={() => handleEpisodeChange(parseInt(episode) + 1)}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#0d0d0f] font-medium rounded-lg transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Episode List Sidebar - Right */}
          <div className="lg:col-span-1 order-3">
            <div className="bg-[#1a1a1f] rounded-lg p-4 sticky top-20">
              <h3 className="font-semibold text-white mb-3">
                Episodes {episodes.length > 0 && `(${episodes.length})`}
              </h3>
              <EpisodeList
                episodes={episodes}
                animeId={animeId}
                currentEpisode={parseInt(episode)}
                type={type}
                onEpisodeSelect={handleEpisodeChange}
                maxHeight="400px"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
