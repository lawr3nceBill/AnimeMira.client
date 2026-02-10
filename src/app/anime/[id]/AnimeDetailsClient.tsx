"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import AnimeCard from "../../components/homecards/AnimeCard";
import EpisodeList from "../../components/EpisodeList";
import CharacterSection from "../../components/CharacterSection";
import {
  AnimeDetails,
  Episode,
  EpisodesApiResponse,
  SearchAnime,
  GenreApiResponse,
} from "@/app/types";
import {
  Play,
  ArrowLeft,
  Star,
  Calendar,
  Clock,
  Tv,
  Captions,
  Mic,
  BookOpen,
  Users,
  Building,
  ChevronDown,
  Loader2,
} from "lucide-react";

interface AnimeDetailsClientProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function AnimeDetailsClient({
  animeData,
  animeId,
}: AnimeDetailsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "overview" | "episodes" | "related"
  >("overview");
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedType, setSelectedType] = useState<"sub" | "dub">("sub");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [genreAnime, setGenreAnime] = useState<SearchAnime[]>([]);
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreDropdownOpen, setGenreDropdownOpen] = useState(false);

  // Fetch genre anime
  useEffect(() => {
    if (!selectedGenre) {
      setGenreAnime([]);
      return;
    }

    const fetchGenreAnime = async () => {
      setGenreLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/genre/${encodeURIComponent(selectedGenre)}`
        );
        if (response.ok) {
          const data: GenreApiResponse = await response.json();
          if (data.success && data.data?.response) {
            setGenreAnime(data.data.response);
          }
        }
      } catch (err) {
        console.error("Failed to fetch genre anime:", err);
      } finally {
        setGenreLoading(false);
      }
    };

    fetchGenreAnime();
  }, [selectedGenre]);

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

  const handleEpisodeSelect = (episodeNumber: number) => {
    router.push(`/anime/${animeId}/watch?ep=${episodeNumber}&type=${selectedType}`);
  };

  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      {/* Hero Section with Background */}
      <div className="relative">
        {/* Background Image */}
        <div
          className="absolute inset-0 h-[450px] bg-cover bg-center blur-md brightness-50"
          style={{ backgroundImage: `url(${animeData.poster})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0f] via-[#0d0d0f]/80 to-[#0d0d0f]/40"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0f] via-transparent to-[#0d0d0f]/50"></div>
        </div>

        {/* Content */}
        <div className="relative max-w-[1400px] mx-auto px-4">
          {/* Back Button */}
          <div className="pt-6 pb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-[#aaaaaa] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </button>
          </div>

          {/* Anime Info */}
          <div className="flex flex-col md:flex-row gap-8 pb-8">
            {/* Poster */}
            <div className="shrink-0">
              <img
                src={animeData.poster}
                alt={animeData.title}
                className="w-48 md:w-56 aspect-[2/3] object-cover rounded-lg shadow-2xl"
              />
            </div>

            {/* Details */}
            <div className="flex-1 pt-4">
              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {animeData.title}
              </h1>
              {animeData.alternativeTitle && (
                <p className="text-[#aaaaaa] mb-4">
                  {animeData.alternativeTitle}
                </p>
              )}

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {animeData.rating && (
                  <span className="px-3 py-1 bg-[#1a1a1f] text-[#aaaaaa] text-sm rounded">
                    {animeData.rating}
                  </span>
                )}
                <span className="px-3 py-1 bg-[#ffbade] text-[#0d0d0f] text-sm font-medium rounded">
                  {animeData.type}
                </span>
                <span className="px-3 py-1 bg-[#1a1a1f] text-[#aaaaaa] text-sm rounded">
                  {animeData.status}
                </span>
                {animeData.MAL_score && (
                  <span className="flex items-center gap-1 px-3 py-1 bg-[#1a1a1f] text-sm rounded">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-white font-medium">
                      {animeData.MAL_score}
                    </span>
                  </span>
                )}
              </div>

              {/* Episode Info */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2 px-3 py-2 bg-[#b0e3af]/10 rounded-lg">
                  <Captions className="w-4 h-4 text-[#b0e3af]" />
                  <span className="text-[#b0e3af] font-medium">
                    {animeData.episodes.sub}
                  </span>
                </div>
                {animeData.episodes.dub > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-[#c9b2ff]/10 rounded-lg">
                    <Mic className="w-4 h-4 text-[#c9b2ff]" />
                    <span className="text-[#c9b2ff] font-medium">
                      {animeData.episodes.dub}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 px-3 py-2 bg-[#1a1a1f] rounded-lg">
                  <Tv className="w-4 h-4 text-[#aaaaaa]" />
                  <span className="text-white font-medium">
                    {animeData.episodes.eps}
                  </span>
                  <span className="text-[#aaaaaa] text-sm">Episodes</span>
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#aaaaaa] mb-6">
                {animeData.duration && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {animeData.duration}
                  </span>
                )}
                {animeData.premiered && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {animeData.premiered}
                  </span>
                )}
                {animeData.studios && (
                  <span className="flex items-center gap-1.5">
                    <Building className="w-4 h-4" />
                    {animeData.studios}
                  </span>
                )}
              </div>

              {/* Genres Dropdown */}
              <div className="relative mb-6">
                <button
                  onClick={() => setGenreDropdownOpen(!genreDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#1a1a1f] hover:bg-[#242428] text-white text-sm rounded-lg border border-[#2a2a2e] transition-colors min-w-[180px]"
                >
                  <span className={selectedGenre ? "text-white" : "text-[#aaaaaa]"}>
                    {selectedGenre || "Select Genre"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#aaaaaa] ml-auto transition-transform ${
                      genreDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {genreDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-56 max-h-60 overflow-y-auto bg-[#1a1a1f] border border-[#2a2a2e] rounded-lg shadow-xl z-30">
                    {animeData.genres.map((genre, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSelectedGenre(
                            selectedGenre === genre ? "" : genre
                          );
                          setGenreDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                          selectedGenre === genre
                            ? "bg-[#ffbade]/10 text-[#ffbade]"
                            : "text-[#aaaaaa] hover:bg-[#242428] hover:text-white"
                        }`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <Link href={`/anime/${animeId}/watch?ep=1&type=sub`}>
                  <button className="flex items-center gap-2 px-6 py-3 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#0d0d0f] font-semibold rounded-lg transition-colors">
                    <Play className="w-5 h-5 fill-current" />
                    Watch Now
                  </button>
                </Link>
                <button className="flex items-center gap-2 px-6 py-3 bg-[#1a1a1f] hover:bg-[#242428] text-white font-medium rounded-lg border border-[#2a2a2e] transition-colors">
                  <BookOpen className="w-5 h-5" />
                  Add to List
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="sticky top-16 z-20 bg-[#0d0d0f] border-b border-[#2a2a2e]">
        <div className="max-w-[1400px] mx-auto px-4">
          <nav className="flex gap-1">
            {[
              { key: "overview", label: "Overview" },
              {
                key: "episodes",
                label: `Episodes (${animeData.episodes.eps})`,
              },
              { key: "related", label: "Related" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`px-5 py-4 text-sm font-medium transition-colors relative ${
                  activeTab === tab.key
                    ? "text-[#ffbade]"
                    : "text-[#aaaaaa] hover:text-white"
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ffbade]"></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1400px] mx-auto px-4 py-8">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Synopsis */}
              <section>
                <h2 className="text-lg font-semibold text-white mb-4">
                  Synopsis
                </h2>
                <p className="text-[#aaaaaa] leading-relaxed">
                  {animeData.synopsis}
                </p>
              </section>

              {/* Characters & Voice Actors */}
              <CharacterSection animeId={animeId} />

              {/* Genre Results */}
              {selectedGenre && (
                <section>
                  <h2 className="text-lg font-semibold text-white mb-4">
                    {selectedGenre} Anime
                  </h2>
                  {genreLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 text-[#ffbade] animate-spin" />
                    </div>
                  ) : genreAnime.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {genreAnime.slice(0, 8).map((anime) => (
                        <AnimeCard key={anime.id} anime={anime} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-[#666666] text-sm">
                      No anime found for this genre.
                    </p>
                  )}
                </section>
              )}

              {/* More Seasons */}
              {animeData.moreSeasons && animeData.moreSeasons.length > 1 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">
                    More Seasons
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {animeData.moreSeasons.map((season) => (
                      <button
                        key={season.id}
                        onClick={() =>
                          router.push(`/anime/${season.id}/watch?ep=1&type=sub`)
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

              {/* Most Popular */}
              {animeData.mostPopular && animeData.mostPopular.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-white mb-4">
                    Most Popular
                  </h2>
                  <div className="grid grid-cols-2 truncate sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {animeData.mostPopular.slice(0, 5).map((anime) => (
                      <AnimeCard key={anime.id} anime={anime} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar - Information */}
            <div className="space-y-6">
              <div className="bg-[#1a1a1f] rounded-lg p-5">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Information
                </h3>
                <div className="space-y-3">
                  {animeData.japanese && (
                    <div>
                      <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                        Japanese
                      </p>
                      <p className="text-white text-sm">{animeData.japanese}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                      Type
                    </p>
                    <p className="text-white text-sm">{animeData.type}</p>
                  </div>
                  <div>
                    <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                      Status
                    </p>
                    <p className="text-white text-sm">{animeData.status}</p>
                  </div>
                  {animeData.premiered && (
                    <div>
                      <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                        Premiered
                      </p>
                      <p className="text-white text-sm">
                        {animeData.premiered}
                      </p>
                    </div>
                  )}
                  {animeData.duration && (
                    <div>
                      <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                        Duration
                      </p>
                      <p className="text-white text-sm">{animeData.duration}</p>
                    </div>
                  )}
                  {animeData.studios && (
                    <div>
                      <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                        Studios
                      </p>
                      <p className="text-white text-sm">{animeData.studios}</p>
                    </div>
                  )}
                  {animeData.aired?.from && (
                    <div>
                      <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                        Aired
                      </p>
                      <p className="text-white text-sm">
                        {animeData.aired.from} - {animeData.aired.to || "?"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "episodes" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Episodes</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedType("sub")}
                  className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    selectedType === "sub"
                      ? "bg-[#b0e3af]/20 text-[#b0e3af]"
                      : "bg-[#1a1a1f] text-[#aaaaaa] hover:text-white"
                  }`}
                >
                  <Captions className="w-4 h-4" />
                  SUB
                </button>
                {animeData.episodes.dub > 0 && (
                  <button
                    onClick={() => setSelectedType("dub")}
                    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      selectedType === "dub"
                        ? "bg-[#c9b2ff]/20 text-[#c9b2ff]"
                        : "bg-[#1a1a1f] text-[#aaaaaa] hover:text-white"
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    DUB
                  </button>
                )}
              </div>
            </div>
            <EpisodeList
              episodes={episodes}
              animeId={animeId}
              type={selectedType}
              onEpisodeSelect={handleEpisodeSelect}
              maxHeight="600px"
            />
          </div>
        )}

        {activeTab === "related" && (
          <div>
            {animeData.related && animeData.related.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {animeData.related.map((anime) => (
                  <AnimeCard key={anime.id} anime={anime} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Users className="w-12 h-12 text-[#2a2a2e] mx-auto mb-4" />
                <p className="text-[#666666]">No related anime found.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
