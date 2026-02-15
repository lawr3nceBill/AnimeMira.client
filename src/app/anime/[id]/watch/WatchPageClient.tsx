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
} from "lucide-react";
import EpisodeList from "@/app/components/EpisodeList";
import Player from "@/app/components/player/Player";
import WatchAnimeInfo from "@/app/components/watch/WatchAnimeInfo";
import WatchControls from "@/app/components/watch/WatchControls";
import { apiFetch } from "@/utils/api";
import { env } from "@/config/env";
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
  const [availableServers, setAvailableServers] = useState<ServersData | null>(null);
  const [loading, setLoading] = useState(true);
  const [megaplayEpisodeId, setMegaplayEpisodeId] = useState<string | null>(null);
  const [animeInfo, setAnimeInfo] = useState<AnimeDetails | null>(initialAnimeInfo);

  // Fetch episodes list
  useEffect(() => {
    apiFetch<EpisodesApiResponse>(`/episodes/${animeId}`)
      .then((data) => {
        if (data.success && data.data) setEpisodes(data.data);
      })
      .catch((err) => console.error("Failed to fetch episodes:", err));
  }, [animeId]);

  // Fetch anime info if not provided
  useEffect(() => {
    if (initialAnimeInfo) return;
    apiFetch<{ success: boolean; data: AnimeDetails }>(`/anime/${animeId}`)
      .then((data) => {
        if (data.success && data.data) setAnimeInfo(data.data);
      })
      .catch((err) => console.error("Failed to fetch anime info:", err));
  }, [animeId, initialAnimeInfo]);

  // Fetch available servers
  useEffect(() => {
    setAvailableServers(null);

    const episodeNum = parseInt(episode);
    const episodeData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!episodeData) return;

    const epMatch = episodeData.id.match(/[?&]ep=(\d+)/);
    setMegaplayEpisodeId(epMatch ? epMatch[1] : null);

    apiFetch<ServersApiResponse>(`/servers/${encodeURIComponent(episodeData.id)}`)
      .then((data) => {
        if (data.success && data.data) {
          setAvailableServers(data.data);
          const hasDub = animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
          if (type === "dub" && !hasDub) setType("sub");
        }
      })
      .catch((err) => console.error("Failed to fetch servers:", err));
  }, [episodes, episode, type, animeInfo?.episodes?.dub]);

  // Fetch stream data
  useEffect(() => {
    if (server === "megaplay") {
      setLoading(false);
      setStreamData(null);
      return;
    }

    const episodeNum = parseInt(episode);
    const hasDub = animeInfo?.episodes?.dub && episodeNum <= animeInfo.episodes.dub;
    if (type === "dub" && !hasDub) return;

    const episodeData = episodes.find((ep) => ep.episodeNumber === episodeNum);
    if (!episodeData && episodes.length > 0) {
      setLoading(false);
      return;
    }
    if (episodes.length === 0) return;

    setLoading(true);
    const streamId = episodeData?.id || `${animeId}::ep=${episode}`;

    apiFetch<StreamApiResponse>(
      `/stream?id=${encodeURIComponent(streamId)}&type=${type}&server=${server}`
    )
      .then((data) => {
        if (data.success && data.data) {
          setStreamData(data.data);
        } else {
          setStreamData(null);
        }
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setStreamData(null);
      })
      .finally(() => setLoading(false));
  }, [animeId, episode, episodes, type, server, animeInfo?.episodes?.dub]);

  const handleEpisodeChange = useCallback(
    (newEpisode: number) => {
      router.push(`/anime/${animeId}/watch?ep=${newEpisode}&type=${type}&server=${server}`);
    },
    [animeId, type, server, router]
  );

  const handleTypeChange = useCallback(
    (newType: "sub" | "dub") => {
      setType(newType);
      router.push(`/anime/${animeId}/watch?ep=${episode}&type=${newType}&server=${server}`);
    },
    [animeId, episode, server, router]
  );

  const handleServerChange = useCallback((newServer: string) => {
    setServer(newServer);
  }, []);

  const filteredSubtitles = useMemo(
    () => streamData?.tracks.filter((track) => track.kind === "captions") || [],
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

  const handlePlayNext = useCallback(
    (epId: string) => handleEpisodeChange(parseInt(epId)),
    [handleEpisodeChange]
  );

  const hasDub = !!(animeInfo?.episodes?.dub && parseInt(episode) <= animeInfo.episodes.dub);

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
              <WatchAnimeInfo animeInfo={animeInfo} animeId={animeId} />
            )}
          </div>

          {/* Video Player - Center */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            <div className="bg-black rounded-lg overflow-hidden relative">
              {loading && (
                <div className="absolute inset-0 bg-[#1a1a1f] flex items-center justify-center z-50 aspect-video">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#ffbade] mx-auto mb-3" />
                    <p className="text-[#aaaaaa]">Loading stream...</p>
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

            {/* Controls */}
            <WatchControls
              type={type}
              server={server}
              episode={episode}
              availableServers={availableServers}
              hasDub={hasDub}
              onTypeChange={handleTypeChange}
              onServerChange={handleServerChange}
            />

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
                        router.push(`/anime/${season.id}/watch?ep=1&type=${type}`)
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
