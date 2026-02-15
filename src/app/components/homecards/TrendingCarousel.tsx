"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { TrendingAnime } from "@/app/types";
import Link from "next/link";
import Image from "next/image";

interface TrendingCarouselProps {
  trendingAnime: TrendingAnime[];
}

export default function TrendingCarousel({ trendingAnime }: TrendingCarouselProps) {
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

    scrollRef.current.scrollTo({ left: newPosition, behavior: "smooth" });
  };

  if (trendingAnime.length === 0) return null;

  return (
    <div className="mb-8">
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

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
      >
        {trendingAnime.map((anime, index) => (
          <Link key={anime.id} href={`/anime/${anime.id}`} className="flex-shrink-0 group">
            <div className="flex items-end gap-2 h-[265px]">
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
                    WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 15%)",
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
