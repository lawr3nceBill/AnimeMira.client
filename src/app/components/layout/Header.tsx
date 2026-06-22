"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, User, LogOut, ChevronDown, Bookmark } from "lucide-react";
import SidebarMenu from "./SidebarMenu";
import type { SearchAnime } from "@/app/types";
import { search as searchAnime } from "@/utils/animeApi";
import { useAuth } from "@/app/context/AuthContext";

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchAnime[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch suggestions with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const data = await searchAnime(searchQuery.trim(), 1);
        if (data.response.length > 0) {
          setSuggestions(data.response.slice(0, 8));
          setShowSuggestions(true);
          setActiveSuggestion(-1);
        }
      } catch {
        // silently fail
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestion((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestion((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    } else if (e.key === "Enter" && activeSuggestion >= 0) {
      e.preventDefault();
      const selected = suggestions[activeSuggestion];
      router.push(`/anime/${selected.id}`);
      setSearchQuery("");
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (anime: SearchAnime) => {
    router.push(`/anime/${anime.id}`);
    setSearchQuery("");
    setShowSuggestions(false);
  };

  const typeBadgeColor = (type: string) => {
    switch (type?.toUpperCase()) {
      case "MOVIE": return "bg-blue-500/20 text-blue-300";
      case "TV": return "bg-green-500/20 text-green-300";
      case "OVA": return "bg-purple-500/20 text-purple-300";
      case "ONA": return "bg-orange-500/20 text-orange-300";
      case "SPECIAL": return "bg-yellow-500/20 text-yellow-300";
      default: return "bg-white/10 text-white/50";
    }
  };

  const headerBg = isHome && !scrolled
    ? "bg-transparent"
    : "bg-[#201f31]/90 backdrop-blur-[10px]";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[70px] transition-all duration-300 ${headerBg}`}
      >
        <nav className="max-w-[1800px] mx-auto px-4 h-full">
          <div className="flex items-center justify-between h-full gap-4">
            {/* Left: Hamburger + Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open menu"
                className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/[0.05]"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/logo.png"
                  alt="AnimeMira Logo"
                  width={36}
                  height={36}
                  className="rounded"
                />
                <span className="text-white font-semibold text-lg tracking-tight hidden sm:block">
                  AnimeMira
                </span>
              </Link>
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 max-w-lg mx-4" ref={searchRef}>
              <form onSubmit={handleSearch} className="w-full">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search anime..."
                    className="w-full px-4 py-2.5 pr-10 bg-white/[0.06] text-white text-sm rounded-full border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#ffbade] transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>

                  {/* Suggestions Dropdown */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1929] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden z-50">
                      {suggestions.map((anime, index) => (
                        <button
                          key={anime.id}
                          type="button"
                          onMouseDown={() => handleSuggestionClick(anime)}
                          onMouseEnter={() => setActiveSuggestion(index)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                            activeSuggestion === index
                              ? "bg-white/[0.08]"
                              : "hover:bg-white/[0.05]"
                          }`}
                        >
                          <Image
                            src={anime.poster}
                            alt={anime.title}
                            width={44}
                            height={60}
                            className="rounded object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">
                              {anime.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              {anime.type && (
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${typeBadgeColor(anime.type)}`}>
                                  {anime.type.toUpperCase()}
                                </span>
                              )}
                              {anime.duration && (
                                <span className="text-[11px] text-white/40">{anime.duration}</span>
                              )}
                              {anime.episodes?.sub > 0 && (
                                <span className="text-[11px] text-white/40">
                                  {anime.type?.toUpperCase() === "MOVIE"
                                    ? null
                                    : `${anime.episodes.sub} eps`}
                                </span>
                              )}
                              {anime.episodes?.dub > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ffbade]/10 text-[#ffbade]/70">
                                  DUB
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                      <button
                        type="submit"
                        className="w-full px-3 py-2.5 text-sm text-[#ffbade] hover:bg-white/[0.05] transition-colors text-left border-t border-white/[0.06]"
                      >
                        See all results for &quot;{searchQuery}&quot;
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* Right: Watch List + Auth */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/watch-list"
                className="hidden md:block px-4 py-2 text-sm text-white/60 hover:text-[#ffbade] transition-colors"
              >
                Watch List
              </Link>

              {!loading && !user && (
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-[#111] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-full transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}

              {user && (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu((v) => !v)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/[0.08] hover:border-white/20 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#ffbade]/20 flex items-center justify-center">
                      <span className="text-[#ffbade] text-xs font-semibold uppercase">
                        {user.username[0]}
                      </span>
                    </div>
                    <span className="hidden sm:block text-sm text-white/80 max-w-[100px] truncate">
                      {user.username}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-white/40 hidden sm:block" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-[#1a1929] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-white/[0.06]">
                        <p className="text-white text-sm font-medium truncate">
                          {user.username}
                        </p>
                        <p className="text-white/40 text-xs truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/user/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                      <Link
                        href="/watch-list"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors border-b border-white/[0.06]"
                      >
                        <Bookmark className="w-4 h-4" />
                        Watch List
                      </Link>
                      <button
                        onClick={async () => {
                          setShowUserMenu(false);
                          await logout();
                          router.push("/");
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Sidebar Menu */}
      <SidebarMenu
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </>
  );
}
