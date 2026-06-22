"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Captions,
  Mic,
  Plus,
  Check,
} from "lucide-react";
import type { AnimeDetails } from "@/app/types";
import ExpandableSynopsis from "../ExpandableSynopsis";
import { useWatchlist } from "@/hooks/useWatchlist";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";

interface HeroSectionProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function HeroSection({ animeData, animeId }: HeroSectionProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { isInList, toggle } = useWatchlist();
  const inList = isInList(animeId);

  const handleToggleList = async () => {
    if (!user) { router.push("/login"); return; }
    await toggle({
      animeId,
      title: animeData.title,
      poster: animeData.poster,
      type: animeData.type,
      episodes: animeData.episodes,
    });
  };

  return (
    <div id="ani_detail" className="relative -mt-[70px]">
      <div className="relative w-full inline-block mb-0">
        {/* Blurred Background Cover */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -inset-5 bg-cover bg-center"
            style={{
              backgroundImage: `url(${animeData.poster})`,
              filter: "blur(20px)",
              opacity: 0.35,
            }}
          />
        </div>

        {/* Main Content */}
        <div className="relative max-w-[1800px] mx-auto px-4">
          <div className="relative pt-[140px] pb-[70px] px-0 lg:pr-[calc(25%-30px)]">
            {/* Poster - Left Side */}
            <div className="hidden md:block absolute top-[138px] left-4 w-[230px] z-10" style={{ boxShadow: "0 40px 40px rgba(0,0,0,0.2)" }}>
              <div className="relative w-full" style={{ paddingBottom: "148%" }}>
                <Image
                  src={animeData.poster}
                  alt={animeData.title}
                  fill
                  className="object-cover"
                  unoptimized
                  priority
                />
              </div>
            </div>

            {/* Mobile Poster */}
            <div className="md:hidden flex justify-center mb-5">
              <Image
                src={animeData.poster}
                alt={animeData.title}
                width={140}
                height={207}
                className="w-[140px] aspect-[2/3] object-cover rounded"
                unoptimized
                priority
              />
            </div>

            {/* Detail Section - Center */}
            <div className="md:pl-[300px] lg:pr-[60px] min-h-[360px]">
              {/* Breadcrumb */}
              <nav className="mb-5 text-sm text-[#ddd]">
                <ol className="flex items-center gap-1.5">
                  <li>
                    <Link href="/" className="hover:text-[#ffbade] transition-colors">Home</Link>
                  </li>
                  <li className="text-white/30">/</li>
                  <li className="text-[#aaaaaa] line-clamp-1">{animeData.title}</li>
                </ol>
              </nav>

              {/* Title */}
              <h2 className="text-[28px] md:text-[40px] font-bold text-white leading-[1.1em] mb-5">
                {animeData.title}
              </h2>

              {/* Stats Badges - Anipaca outlined style */}
              <div className="flex flex-wrap items-center gap-0.5 mb-7 text-[13px]">
                {animeData.rating && (
                  <span className="inline-flex items-center px-1.5 h-5 bg-white text-[#111] text-xs font-semibold rounded-l">
                    {animeData.rating}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-1.5 h-5 bg-[#b0e3af] text-[#111] text-xs font-semibold">
                  <Captions className="w-3 h-3" />
                  {animeData.episodes.sub}
                </span>
                {animeData.episodes.dub > 0 && (
                  <span className="inline-flex items-center gap-1 px-1.5 h-5 bg-[#B9E7FF] text-[#111] text-xs font-semibold rounded-r">
                    <Mic className="w-3 h-3" />
                    {animeData.episodes.dub}
                  </span>
                )}
                <span className="w-1 h-1 rounded-full bg-white/30 mx-1.5" />
                <span className="text-white">{animeData.type}</span>
                {animeData.duration && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-white/30 mx-1.5" />
                    <span className="text-white">{animeData.duration}</span>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 mb-7">
                <Link href={`/anime/${animeId}/watch?ep=1&type=sub`}>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-[30px] transition-colors shadow-none">
                    <Play className="w-4 h-4 fill-current scale-[0.8]" />
                    Watch now
                  </button>
                </Link>
                <button
                  onClick={handleToggleList}
                  className={`flex items-center gap-2 px-5 py-2.5 font-medium rounded-[30px] transition-colors shadow-none ${
                    inList
                      ? "bg-[#ffbade] text-[#111] hover:bg-[#ffa8ce]"
                      : "bg-white hover:bg-white/90 text-[#111]"
                  }`}
                >
                  {inList ? (
                    <><Check className="w-4 h-4 scale-[0.8]" />In List</>
                  ) : (
                    <><Plus className="w-4 h-4 scale-[0.8]" />Add to List</>
                  )}
                </button>
              </div>

              {/* Description */}
              <div className="mb-0">
                <ExpandableSynopsis
                  synopsis={animeData.synopsis}
                  seoText={`Amira is the best site to watch ${animeData.title} SUB online${animeData.episodes.dub > 0 ? `, or you can even watch ${animeData.title} DUB in HD quality` : ""}.${animeData.studios ? ` You can also find ${animeData.studios} anime on Amira website.` : ""}`}
                  textClassName="text-white/80 text-[13px] font-light leading-[1.5em]"
                  seoClassName="text-white/40 text-[12px] font-light leading-[1.5em] mt-3"
                />
              </div>
            </div>

            {/* Sidebar Info Panel - Right Side (Desktop) */}
            <div className="hidden lg:block absolute top-0 right-0 bottom-0 bg-white/10 overflow-hidden" style={{ width: "calc(25% - 30px)" }}>
              <div className="absolute top-1/2 -translate-y-1/2 left-[30px] right-[30px] max-h-[90%] overflow-auto">
                {/* Info Items */}
                {animeData.japanese && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Japanese:</span>
                    <span className="text-[#aaa]">{animeData.japanese}</span>
                  </div>
                )}
                {animeData.alternativeTitle && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Synonyms:</span>
                    <span className="text-[#aaa]">{animeData.alternativeTitle}</span>
                  </div>
                )}
                {animeData.aired?.from && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Aired:</span>
                    <span className="text-[#aaa]">
                      {animeData.aired.from} - {animeData.aired.to || "?"}
                    </span>
                  </div>
                )}
                {animeData.premiered && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Premiered:</span>
                    <span className="text-[#aaa]">{animeData.premiered}</span>
                  </div>
                )}
                {animeData.duration && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Duration:</span>
                    <span className="text-[#aaa]">{animeData.duration}</span>
                  </div>
                )}
                <div className="mb-2.5 text-[13px] leading-[1.4em]">
                  <span className="font-semibold mr-1.5">Status:</span>
                  <span className="text-[#aaa]">{animeData.status}</span>
                </div>
                {animeData.MAL_score && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">MAL Score:</span>
                    <span className="text-[#aaa]">{animeData.MAL_score}</span>
                  </div>
                )}
                {animeData.studios && (
                  <div className="mb-2.5 text-[13px] leading-[1.4em]">
                    <span className="font-semibold mr-1.5">Studios:</span>
                    <span className="text-[#aaa]">{animeData.studios}</span>
                  </div>
                )}

                {/* Genres as pill badges */}
                {animeData.genres && animeData.genres.length > 0 && (
                  <div className="py-2.5 border-t border-b border-white/10 mb-2.5">
                    <span className="font-semibold text-[13px] block mb-1.5">Genres:</span>
                    <div className="flex flex-wrap gap-1">
                      {animeData.genres.map((genre) => (
                        <Link
                          key={genre}
                          href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
                          className="inline-block text-xs leading-[1.1em] px-2 py-1 border border-white/40 rounded-[20px] text-white hover:border-[#ffbade] hover:text-[#ffbade] transition-colors"
                        >
                          {genre}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile/Tablet Info Section */}
          <div className="lg:hidden -mx-4 px-5 py-5 bg-[#201f31]/50">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              {animeData.japanese && (
                <div>
                  <span className="font-semibold mr-1.5">Japanese:</span>
                  <span className="text-[#aaa]">{animeData.japanese}</span>
                </div>
              )}
              <div>
                <span className="font-semibold mr-1.5">Status:</span>
                <span className="text-[#aaa]">{animeData.status}</span>
              </div>
              {animeData.studios && (
                <div>
                  <span className="font-semibold mr-1.5">Studios:</span>
                  <span className="text-[#aaa]">{animeData.studios}</span>
                </div>
              )}
              {animeData.MAL_score && (
                <div>
                  <span className="font-semibold mr-1.5">MAL Score:</span>
                  <span className="text-[#aaa]">{animeData.MAL_score}</span>
                </div>
              )}
            </div>
            {animeData.genres && animeData.genres.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {animeData.genres.map((genre) => (
                  <Link
                    key={genre}
                    href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
                    className="inline-block text-xs px-2 py-1 border border-white/40 rounded-[20px] text-white hover:text-[#ffbade] transition-colors"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
