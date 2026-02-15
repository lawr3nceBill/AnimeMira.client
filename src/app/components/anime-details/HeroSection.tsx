"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Building,
} from "lucide-react";
import type { AnimeDetails } from "@/app/types";
import GenreDropdown from "./GenreDropdown";

interface HeroSectionProps {
  animeData: AnimeDetails;
  animeId: string;
}

export default function HeroSection({ animeData, animeId }: HeroSectionProps) {
  const router = useRouter();

  return (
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
            <Image
              src={animeData.poster}
              alt={animeData.title}
              width={224}
              height={336}
              className="w-48 md:w-56 aspect-[2/3] object-cover rounded-lg shadow-2xl"
              unoptimized
              priority
            />
          </div>

          {/* Details */}
          <div className="flex-1 pt-4">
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
            <GenreDropdown genres={animeData.genres} />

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
  );
}
