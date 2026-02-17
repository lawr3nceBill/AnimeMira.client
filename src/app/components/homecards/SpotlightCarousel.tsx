"use client";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Play, Captions, Mic } from "lucide-react";
import { SpotlightAnime } from "@/app/types";
import Link from "next/link";

interface SpotlightCarouselProps {
  spotlight?: SpotlightAnime[];
}

export default function SpotlightCarousel({ spotlight }: SpotlightCarouselProps) {
  const animeData = spotlight || [];
  const [currentSlide, setCurrentSlide] = useState(0);

  const totalSlides = animeData.length;

  const changeSlide = (direction: number): void => {
    if (totalSlides === 0) return;

    setCurrentSlide((prev) => {
      const newSlide = prev + direction;
      if (newSlide < 0) return totalSlides - 1;
      if (newSlide >= totalSlides) return 0;
      return newSlide;
    });
  };

  const goToSlide = (index: number): void => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    if (totalSlides === 0) return;

    const interval = setInterval(() => {
      changeSlide(1);
    }, 6000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide, totalSlides]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "ArrowLeft") changeSlide(-1);
      if (e.key === "ArrowRight") changeSlide(1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [totalSlides]);

  const [touchStart, setTouchStart] = useState<number>(0);
  const [touchEnd, setTouchEnd] = useState<number>(0);

  const handleTouchStart = (e: React.TouchEvent): void => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent): void => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (): void => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) changeSlide(1);
    if (isRightSwipe) changeSlide(-1);

    setTouchStart(0);
    setTouchEnd(0);
  };

  if (totalSlides === 0) {
    return (
      <div className="w-full h-[500px] md:h-[600px] bg-[#201f31] flex items-center justify-center -mt-[70px] pt-[70px]">
        <p className="text-white/30">No anime available</p>
      </div>
    );
  }

  const currentAnime = animeData[currentSlide];

  return (
    <div
      className="relative w-full h-[500px] md:h-[600px] overflow-hidden group -mt-[70px]"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out"
        style={{
          backgroundImage: `url(${currentAnime.poster})`,
          backgroundPosition: "center 20%",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#201f31] via-[#201f31]/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#201f31] via-[#201f31]/30 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#201f31]/60 via-transparent to-transparent"></div>
      </div>

      {/* Content - positioned at bottom */}
      <div className="relative h-full max-w-[1800px] mx-auto px-4 flex items-end pb-16">
        <div className="max-w-[640px] space-y-4">
          {/* Rank */}
          <span className="text-[#ffbade] text-lg font-normal">
            #{currentAnime.rank} Spotlight
          </span>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-[3rem] font-bold text-white leading-[1.3] line-clamp-2">
            {currentAnime.title}
          </h1>

          {/* Meta detail row */}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="px-2.5 py-1 bg-white/[0.08] text-[#aaaaaa] text-xs rounded">
              {currentAnime.type}
            </span>
            {currentAnime.quality && (
              <span className="px-2.5 py-1 bg-[#ffbade] text-[#111] text-xs font-semibold rounded">
                {currentAnime.quality}
              </span>
            )}
            {currentAnime.duration && (
              <span className="text-[#aaaaaa]">{currentAnime.duration}</span>
            )}
            {currentAnime.aired && (
              <>
                <span className="w-1 h-1 rounded-full bg-white/20"></span>
                <span className="text-[#aaaaaa]">{currentAnime.aired}</span>
              </>
            )}
            {/* Sub/Dub ticks */}
            <div className="flex items-center gap-0 ml-1">
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#b0e3af] text-[#111] text-[11px] font-semibold rounded-l">
                <Captions className="w-3 h-3" />
                <span>{currentAnime.episodes.sub}</span>
              </div>
              {currentAnime.episodes.dub != null && currentAnime.episodes.dub > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#B9E7FF] text-[#111] text-[11px] font-semibold rounded-r">
                  <Mic className="w-3 h-3" />
                  <span>{currentAnime.episodes.dub}</span>
                </div>
              )}
            </div>
          </div>

          {/* Synopsis */}
          <p className="text-white/60 text-[0.95em] font-light leading-[1.6] line-clamp-3">
            {currentAnime.synopsis}
          </p>

          {/* Buttons - pill shaped */}
          <div className="flex items-center gap-3 pt-2">
            <Link href={`/anime/${currentAnime.id}`}>
              <button className="flex items-center gap-2 px-7 py-3 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full transition-colors">
                <Play className="w-4 h-4 fill-current" />
                Watch Now
              </button>
            </Link>
            <Link href={`/anime/${currentAnime.id}`}>
              <button className="px-7 py-3 bg-[#3a3951] hover:bg-[#403f59] text-white font-medium rounded-full transition-colors">
                Detail
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Arrows - stacked vertically at bottom-right */}
      <div className="absolute bottom-5 right-5 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => changeSlide(1)}
          className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-[#ffbade] text-white hover:text-[#111] rounded-md transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight className="w-[18px] h-[18px]" />
        </button>
        <button
          onClick={() => changeSlide(-1)}
          className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-[#ffbade] text-white hover:text-[#111] rounded-md transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-[18px] h-[18px]" />
        </button>
      </div>

      {/* Progress Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
        {animeData.slice(0, 10).map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-1 rounded-full transition-all ${
              index === currentSlide
                ? "w-8 bg-[#ffbade]"
                : "w-1 bg-white/30 hover:bg-white/50"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
