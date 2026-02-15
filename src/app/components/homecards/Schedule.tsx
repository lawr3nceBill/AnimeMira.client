"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Play, Loader2 } from "lucide-react";
import Link from "next/link";
import { env } from "@/config/env";

interface ScheduleAnime {
  id: string;
  time: string;
  title: string;
  alternativeTitle: string;
  episode: number;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getTimezoneString(): string {
  const offset = -new Date().getTimezoneOffset();
  const hours = Math.floor(Math.abs(offset) / 60);
  const minutes = Math.abs(offset) % 60;
  const sign = offset >= 0 ? "+" : "-";
  return `GMT${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function formatDate(date: Date): { day: string; dateStr: string } {
  const dayName = DAYS[date.getDay()];
  const dayNum = date.getDate();
  const month = date.toLocaleDateString("en-US", { month: "short" });
  return { day: dayName, dateStr: `${month} ${dayNum}` };
}

function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function getWeekDates(): Date[] {
  const today = new Date();
  const dates: Date[] = [];

  // Get 7 days before and 7 days after today (15 days total)
  for (let i = -7; i <= 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(date);
  }

  return dates;
}

export default function Schedule() {
  const [weekDates] = useState<Date[]>(getWeekDates());
  const [scheduleData, setScheduleData] = useState<Map<number, ScheduleAnime[]>>(new Map());
  const [selectedIndex, setSelectedIndex] = useState(7); // Today is at index 7
  const [loading, setLoading] = useState<Set<number>>(new Set());
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchScheduleForDate = async (date: Date, index: number) => {
    const dayOfMonth = date.getDate();
    const url = `${env.apiUrl}/schedule?date=${dayOfMonth}`;

    setLoading(prev => new Set(prev).add(index));

    try {
      const response = await fetch(url, { cache: "no-store" });
      const data = await response.json();

      if (data.success && data.data?.response) {
        setScheduleData(prev => {
          const newMap = new Map(prev);
          newMap.set(index, data.data.response);
          return newMap;
        });
      }
    } catch (err) {
      console.error("[Schedule] Failed to fetch schedule:", err);
    } finally {
      setLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(index);
        return newSet;
      });
    }
  };

  // Fetch today's schedule on mount
  useEffect(() => {
    fetchScheduleForDate(weekDates[7], 7);
  }, []);

  // Fetch schedule when selecting a new day
  useEffect(() => {
    if (!scheduleData.has(selectedIndex)) {
      fetchScheduleForDate(weekDates[selectedIndex], selectedIndex);
    }
  }, [selectedIndex]);

  // Set initial time and update clock every second (client-side only)
  useEffect(() => {
    setCurrentTime(new Date());
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Update scroll buttons based on scroll position
  const updateScrollButtons = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  // Listen to scroll events
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    container.addEventListener("scroll", updateScrollButtons);
    updateScrollButtons();

    return () => container.removeEventListener("scroll", updateScrollButtons);
  }, [weekDates]);

  // Scroll to center today's date on mount
  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const todayButton = container.children[7] as HTMLElement;
      if (todayButton) {
        const scrollPosition = todayButton.offsetLeft - (container.clientWidth / 2) + (todayButton.clientWidth / 2);
        container.scrollTo({ left: scrollPosition, behavior: "auto" });
        setTimeout(updateScrollButtons, 100);
      }
    }
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 200;
    const newPosition =
      direction === "left"
        ? scrollRef.current.scrollLeft - scrollAmount
        : scrollRef.current.scrollLeft + scrollAmount;

    scrollRef.current.scrollTo({
      left: newPosition,
      behavior: "smooth",
    });
  };

  const selectedAnimes = scheduleData.get(selectedIndex) || [];
  const isLoadingSelected = loading.has(selectedIndex);
  const displayedAnimes = showAll ? selectedAnimes : selectedAnimes.slice(0, 6);

  const timeString = currentTime?.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }) ?? "--:--:--";

  return (
    <div className="bg-[#1a1a1f] rounded-lg overflow-hidden">
      {/* Header with Tabs */}
      <div className="p-4 pb-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">
            Estimated Schedule
          </h3>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[#aaaaaa]">{getTimezoneString()}</span>
            <span className="bg-[#ffbade] text-[#0d0d0f] px-2 py-0.5 rounded text-xs font-medium">
              {timeString}
            </span>
          </div>
        </div>

        {/* Day Tabs with Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={`shrink-0 p-1 transition-colors ${
              canScrollLeft
                ? "text-[#aaaaaa] hover:text-white"
                : "text-[#444] cursor-not-allowed"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-1 flex-1 overflow-x-auto scrollbar-hide scroll-smooth"
          >
            {weekDates.map((date, index) => {
              const { day: dayName, dateStr } = formatDate(date);
              const isSelected = index === selectedIndex;
              const isTodayDate = isToday(date);

              return (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedIndex(index);
                    setShowAll(false);
                  }}
                  className={`flex-shrink-0 w-[calc((100%-24px)/3)] md:w-[calc((100%-48px)/7)] py-2 rounded-lg text-center transition-colors ${
                    isSelected
                      ? "bg-[#ffbade] text-[#0d0d0f]"
                      : "bg-[#242428] text-[#aaaaaa] hover:text-white"
                  }`}
                >
                  <div className="text-sm font-medium">
                    {dayName}
                    {isTodayDate && !isSelected && (
                      <span className="ml-1 w-1.5 h-1.5 bg-[#ffbade] rounded-full inline-block" />
                    )}
                  </div>
                  <div className="text-xs opacity-70">{dateStr}</div>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={`shrink-0 p-1 transition-colors ${
              canScrollRight
                ? "text-[#aaaaaa] hover:text-white"
                : "text-[#444] cursor-not-allowed"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Timetable */}
      <div className="p-4">
        {isLoadingSelected ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="w-6 h-6 animate-spin text-[#ffbade]" />
          </div>
        ) : selectedAnimes.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-[#aaaaaa]">
            No scheduled releases for this day
          </div>
        ) : (
          <div className="space-y-0">
            {displayedAnimes.map((anime, index) => (
              <div key={`${anime.id}-${index}`}>
                <Link
                  href={`/anime/${anime.id}`}
                  className="flex items-center gap-4 py-3 hover:bg-[#242428] -mx-4 px-4 transition-colors group"
                >
                  {/* Time */}
                  <span className="text-[#aaaaaa] text-sm font-medium w-14 shrink-0">
                    {anime.time}
                  </span>

                  {/* Title */}
                  <span className="flex-1 text-white font-medium truncate group-hover:text-[#ffbade] transition-colors">
                    {anime.title}
                  </span>

                  {/* Episode */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[#aaaaaa] text-sm">
                      Episode {anime.episode}
                    </span>
                    <Play className="w-4 h-4 text-[#ffbade] fill-[#ffbade]" />
                  </div>
                </Link>
                {index < displayedAnimes.length - 1 && (
                  <div className="h-px bg-[#2a2a2e]" />
                )}
              </div>
            ))}

            {/* Show More */}
            {selectedAnimes.length > 6 && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="w-full text-center text-[#ffbade] text-sm py-3 hover:underline"
              >
                {showAll ? "Show less" : "Show more"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
