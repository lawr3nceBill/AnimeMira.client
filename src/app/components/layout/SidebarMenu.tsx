"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, ChevronDown, Home, Captions, Mic, Flame, Film, Tv, MonitorPlay, Sparkles, Star } from "lucide-react";
import { GENRE_LIST } from "@/config/constants";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/category/subbed-anime", label: "Subbed Anime", icon: Captions },
  { href: "/category/dubbed-anime", label: "Dubbed Anime", icon: Mic },
  { href: "/category/most-popular", label: "Most Popular", icon: Flame },
  { href: "/category/movie", label: "Movies", icon: Film },
  { href: "/category/tv", label: "TV Series", icon: Tv },
  { href: "/category/ova", label: "OVA", icon: MonitorPlay },
  { href: "/category/ona", label: "ONA", icon: MonitorPlay },
  { href: "/category/special", label: "Specials", icon: Sparkles },
  { href: "/category/most-favorite", label: "Most Favorite", icon: Star },
];

const FULL_GENRE_LIST = [
  "Action", "Adventure", "Cars", "Comedy", "Dementia", "Demons",
  "Drama", "Ecchi", "Fantasy", "Game", "Harem", "Historical",
  "Horror", "Isekai", "Josei", "Kids", "Magic", "Martial Arts",
  "Mecha", "Military", "Music", "Mystery", "Parody", "Police",
  "Psychological", "Romance", "Samurai", "School", "Sci-Fi", "Seinen",
  "Shoujo", "Shounen", "Slice of Life", "Space", "Sports", "Super Power",
  "Supernatural", "Thriller", "Vampire",
];

interface SidebarMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SidebarMenu({ isOpen, onClose }: SidebarMenuProps) {
  const [genreOpen, setGenreOpen] = useState(false);
  const [showAllGenres, setShowAllGenres] = useState(false);

  const displayedGenres = showAllGenres ? FULL_GENRE_LIST : FULL_GENRE_LIST.slice(0, 15);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-[199] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar panel */}
      <div
        className={`fixed top-0 left-0 h-full w-[280px] bg-[#201f31] z-[200] transform transition-transform duration-300 overflow-y-auto ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-[70px] border-b border-white/[0.08]">
          <span className="text-white font-semibold text-lg">Menu</span>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex items-center gap-3 px-5 py-3 text-[15px] text-white/70 hover:text-[#ffbade] hover:bg-white/[0.03] transition-colors"
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}

          {/* Genre submenu */}
          <div className="border-t border-white/[0.08] mt-1 pt-1">
            <button
              onClick={() => setGenreOpen(!genreOpen)}
              className="flex items-center justify-between w-full px-5 py-3 text-[15px] text-white/70 hover:text-[#ffbade] transition-colors"
            >
              <span>Genre</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  genreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
                genreOpen ? "max-h-[2000px]" : "max-h-0"
              }`}
            >
              <div className="grid grid-cols-2 gap-x-2 gap-y-0 px-3 pb-3">
                {displayedGenres.map((genre) => (
                  <Link
                    key={genre}
                    href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
                    onClick={onClose}
                    className="px-2 py-2 text-[13px] text-white/50 hover:text-[#ffbade] transition-colors truncate"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
              <button
                onClick={() => setShowAllGenres(!showAllGenres)}
                className="w-full px-5 py-2 text-[13px] text-[#ffbade] hover:underline"
              >
                {showAllGenres ? "Show Less" : "Show More"}
              </button>
            </div>
          </div>

          {/* Extra links */}
          <div className="border-t border-white/[0.08] mt-1 pt-1">
            <Link
              href="/az-list"
              onClick={onClose}
              className="flex items-center gap-3 px-5 py-3 text-[15px] text-white/70 hover:text-[#ffbade] hover:bg-white/[0.03] transition-colors"
            >
              A-Z List
            </Link>
            <Link
              href="/schedule"
              onClick={onClose}
              className="flex items-center gap-3 px-5 py-3 text-[15px] text-white/70 hover:text-[#ffbade] hover:bg-white/[0.03] transition-colors"
            >
              Schedule
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
