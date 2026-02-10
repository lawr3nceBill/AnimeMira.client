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
      <div className="w-full h-[400px] md:h-[500px] bg-[#0d0d0f] flex items-center justify-center">
        <p className="text-[#666666]">No anime available</p>
      </div>
    );
  }

  const currentAnime = animeData[currentSlide];

  return (
    <div
      className="relative w-full h-[400px] md:h-[500px] overflow-hidden group"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out scale-105"
        style={{
          backgroundImage: `url(${currentAnime.poster})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0f] via-[#0d0d0f]/80 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0f] via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative h-full max-w-[1400px] mx-auto px-4 flex items-center">
        <div className="max-w-xl space-y-4">
          {/* Rank & Type */}
          <div className="flex items-center gap-3">
            <span className="text-[#ffbade] text-sm font-medium">
              #{currentAnime.rank} Spotlight
            </span>
            <span className="px-2 py-0.5 bg-[#1a1a1f] text-[#aaaaaa] text-xs rounded">
              {currentAnime.type}
            </span>
            {currentAnime.quality && (
              <span className="px-2 py-0.5 bg-[#ffbade] text-[#0d0d0f] text-xs font-medium rounded">
                {currentAnime.quality}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
            {currentAnime.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#aaaaaa]">
            {currentAnime.aired && <span>{currentAnime.aired}</span>}
            {currentAnime.duration && (
              <>
                <span className="w-1 h-1 rounded-full bg-[#666666]"></span>
                <span>{currentAnime.duration}</span>
              </>
            )}
          </div>

          {/* Episodes Info */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#b0e3af]/20 rounded">
              <Captions className="w-3.5 h-3.5 text-[#b0e3af]" />
              <span className="text-[#b0e3af] text-sm font-medium">
                {currentAnime.episodes.sub}
              </span>
            </div>
            {currentAnime.episodes.dub != null && currentAnime.episodes.dub > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#c9b2ff]/20 rounded">
                <Mic className="w-3.5 h-3.5 text-[#c9b2ff]" />
                <span className="text-[#c9b2ff] text-sm font-medium">
                  {currentAnime.episodes.dub}
                </span>
              </div>
            )}
          </div>

          {/* Synopsis */}
          <p className="text-[#aaaaaa] text-sm md:text-base line-clamp-3 leading-relaxed">
            {currentAnime.synopsis}
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Link href={`/anime/${currentAnime.id}`}>
              <button className="flex items-center gap-2 px-6 py-3 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#0d0d0f] font-semibold rounded-lg transition-colors">
                <Play className="w-5 h-5 fill-current" />
                Watch Now
              </button>
            </Link>
            <Link href={`/anime/${currentAnime.id}`}>
              <button className="px-6 py-3 bg-[#1a1a1f] hover:bg-[#242428] text-white font-medium rounded-lg border border-[#2a2a2e] transition-colors">
                Details
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={() => changeSlide(-1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#1a1a1f]/80 hover:bg-[#1a1a1f] text-white rounded-full opacity-0 group-hover:opacity-100 transition-all border border-[#2a2a2e]"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={() => changeSlide(1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-[#1a1a1f]/80 hover:bg-[#1a1a1f] text-white rounded-full opacity-0 group-hover:opacity-100 transition-all border border-[#2a2a2e]"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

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
