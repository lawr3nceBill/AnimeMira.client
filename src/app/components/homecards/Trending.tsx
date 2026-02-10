"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronRight, ChevronLeft, Mic, Captions } from "lucide-react";
// Note: useState/useEffect still used by TrendingCarousel sub-component
import { Anime, TrendingAnime } from "@/app/types";
import Link from "next/link";
import Image from "next/image";

interface CategoryData {
  title: string;
  items: Anime[];
  href: string;
}

interface TrendingProps {
  trending?: TrendingAnime[];
  topAiring?: Anime[];
  mostPopular?: Anime[];
  mostFavorite?: Anime[];
  latestCompleted?: Anime[];
}

function TrendingCarousel({ trendingAnime }: { trendingAnime: TrendingAnime[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    container.addEventListener("scroll", updateScrollButtons);
    updateScrollButtons();

    return () => container.removeEventListener("scroll", updateScrollButtons);
  }, [trendingAnime]);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    const newPosition =
      direction === "left"
        ? scrollRef.current.scrollLeft - scrollAmount
        : scrollRef.current.scrollLeft + scrollAmount;

    scrollRef.current.scrollTo({
      left: newPosition,
      behavior: "smooth",
    });
  };

  if (trendingAnime.length === 0) return null;

  return (
    <div className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-semibold text-white">Trending</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={`p-1.5 rounded border border-[#2a2a2e] transition-colors ${
              canScrollLeft
                ? "text-white hover:bg-[#1a1a1f]"
                : "text-[#666666] cursor-not-allowed"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={`p-1.5 rounded border border-[#2a2a2e] transition-colors ${
              canScrollRight
                ? "text-white hover:bg-[#1a1a1f]"
                : "text-[#666666] cursor-not-allowed"
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Trending Cards */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
      >
        {trendingAnime.map((anime, index) => (
          <Link
            key={anime.id}
            href={`/anime/${anime.id}`}
            className="flex-shrink-0 group"
          >
            <div className="flex items-end gap-2 h-[265px]">
              {/* Vertical Title and Number - Left Side */}
              <div className="flex flex-col items-center justify-between h-full py-2">
                <h3
                  className="text-white text-md font-medium truncate group-hover:text-[#ffbade] transition-colors flex-1 flex items-center relative"
                  style={{
                    writingMode: "vertical-rl",
                    textOrientation: "mixed",
                    transform: "rotate(180deg)",
                    maxHeight: "200px",
                    overflow: "hidden",
                    maskImage: "linear-gradient(to top, transparent 0%, black 15%)",
                    WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 15%)"
                  }}
                >
                  {anime.title}
                </h3>
                <span
                  className={`text-3xl font-bold ${
                    index < 3 ? "text-[#ffbade]" : "text-white/50"
                  }`}
                  style={{
                    textShadow: index < 3 ? "0 0 20px rgba(255,186,222,0.3)" : "none",
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              {/* Poster Image */}
              <div className="relative w-[185px] h-[265px] rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={anime.poster}
                  alt={anime.title}
                  fill
                  sizes="185px"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function AnimeListItem({ anime }: { anime: Anime }) {
  return (
    <Link href={`/anime/${anime.id}`} className="group">
      <div className="flex items-center gap-3 py-3">
        {/* Poster */}
        <div className="relative w-14 h-20 rounded overflow-hidden flex-shrink-0">
          <Image
            src={anime.poster}
            alt={anime.title}
            fill
            sizes="56px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-white group-hover:text-[#ffbade] transition-colors line-clamp-2 mb-2">
            {anime.title}
          </h4>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Type Badge */}
            <span className="px-2 py-0.5 text-xs font-medium bg-[#2a2a2e] text-white/80 rounded">
              {anime.type}
            </span>
            {/* Sub/Dub Badges */}
            {anime.episodes.sub > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-blue-600/20 text-blue-400 rounded">
                <Captions className="w-3 h-3 inline mr-1" /> SUB {anime.episodes.sub}
              </span>
            )}
            {anime.episodes.dub > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-purple-600/20 text-purple-400 rounded">
                <Mic className="w-3 h-3 inline mr-1" /> DUB {anime.episodes.dub}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function CategoryColumn({ category }: { category: CategoryData }) {
  return (
    <div className="bg-[#16161a] rounded-lg p-4">
      {/* Column Header */}
      <h3 className="text-lg font-semibold text-white mb-4">{category.title}</h3>

      {/* Anime List */}
      <div className="divide-y divide-[#2a2a2e]">
        {category.items.slice(0, 5).map((anime) => (
          <AnimeListItem key={anime.id} anime={anime} />
        ))}
      </div>

      {/* View More Link */}
      <Link
        href={category.href}
        className="flex items-center justify-center gap-1 mt-4 py-2 text-sm text-[#ffbade] hover:text-white transition-colors"
      >
        View more
        <ChevronRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default function Trending({
  trending,
  topAiring,
  mostPopular,
  mostFavorite,
  latestCompleted,
}: TrendingProps) {
  const trendingAnime = trending?.slice(0, 10) || [];

  const categories: CategoryData[] = [
    {
      title: "Top Airing",
      items: topAiring || [],
      href: "/category/top-airing",
    },
    {
      title: "Most Popular",
      items: mostPopular || [],
      href: "/category/most-popular",
    },
    {
      title: "Most Favorite",
      items: mostFavorite || [],
      href: "/category/most-favorite",
    },
    {
      title: "Latest Completed",
      items: latestCompleted || [],
      href: "/category/latest-completed",
    },
  ];

  if (categories.every((cat) => cat.items.length === 0) && trendingAnime.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-[#0d0d0f] py-8">
      <div className="max-w-[1400px] mx-auto px-4">
        {/* Trending Carousel */}
        <TrendingCarousel trendingAnime={trendingAnime} />

        {/* Responsive Grid: 1 col mobile, 2 cols tablet, 4 cols desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {categories.map((category) => (
            <CategoryColumn key={category.title} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
