"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, Menu, X, ChevronDown } from "lucide-react";

// const GENRE_LIST = [
//   "Action", "Adventure", "Comedy", "Drama", "Fantasy",
//   "Horror", "Mystery", "Romance", "Sci-Fi", "Slice of Life",
//   "Sports", "Supernatural", "Thriller", "Isekai", "Mecha",
// ];

// removed Slice of Life from desktop and mobile genre lists
const GENRE_LIST = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Sports",
  "Supernatural",
  "Thriller",
  "Isekai",
  "Mecha",
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [genreOpen, setGenreOpen] = useState(false);
  const [mobileGenreOpen, setMobileGenreOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMenuOpen(false);
    }
  };

  const navLinks = [
    { href: "/az-list", label: "A-Z List" },
    { href: "/schedule", label: "Schedule" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0d0d0f] border-b border-[#2a2a2e]">
      <nav className="max-w-[1400px] mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo.png"
              alt="AnimeMira Logo"
              width={32}
              height={32}
              className="rounded"
            />
            <span className="text-white font-bold text-xl tracking-tight">
              AnimeMira
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 ml-8">
            <Link
              href="/"
              className="px-4 py-2 text-sm text-[#aaaaaa] hover:text-white transition-colors"
            >
              Home
            </Link>

            {/* Genre Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setGenreOpen(true)}
              onMouseLeave={() => setGenreOpen(false)}
            >
              <Link
                href="/genre"
                className="flex items-center gap-1 px-4 py-2 text-sm text-[#aaaaaa] hover:text-white transition-colors"
              >
                Genre
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${genreOpen ? "rotate-180" : ""}`}
                />
              </Link>
              {genreOpen && (
                <div className="absolute top-full left-0 mt-0 w-[420px] bg-[#1a1a1f] border border-[#2a2a2e] rounded-lg shadow-xl z-50 p-3">
                  <div className="grid grid-cols-3 gap-1">
                    {GENRE_LIST.map((genre) => (
                      <Link
                        key={genre}
                        href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
                        className="px-3 py-2 text-sm text-[#aaaaaa] hover:text-[#ffbade] hover:bg-[#242428] rounded-md transition-colors"
                        onClick={() => setGenreOpen(false)}
                      >
                        {genre}
                      </Link>
                    ))}
                  </div>
                  {/* <div className="border-t border-[#2a2a2e] mt-2 pt-2">
                    <Link
                      href="/genre"
                      className="block px-3 py-2 text-sm text-[#ffbade] hover:bg-[#242428] rounded-md transition-colors text-center"
                      onClick={() => setGenreOpen(false)}
                    >
                      View all genres
                    </Link>
                  </div> */}
                </div>
              )}
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm text-[#aaaaaa] hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search anime..."
                  className="w-full px-4 py-2.5 pl-10 bg-[#1a1a1f] text-white text-sm rounded-lg border border-[#2a2a2e] focus:outline-none focus:border-[#ffbade] placeholder-[#666666] transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
              </div>
            </form>
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/watch-list"
              className="px-4 py-2 text-sm text-[#aaaaaa] hover:text-white transition-colors"
            >
              Watch List
            </Link>
            <button className="px-5 py-2 text-sm font-medium text-[#0d0d0f] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-lg transition-colors">
              Sign In
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden text-white p-2 hover:bg-[#1a1a1f] rounded-lg transition-colors"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-[#2a2a2e]">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search anime..."
                  className="w-full px-4 py-3 pl-10 bg-[#1a1a1f] text-white text-sm rounded-lg border border-[#2a2a2e] focus:outline-none focus:border-[#ffbade] placeholder-[#666666]"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
              </div>
            </form>

            {/* Mobile Nav Links */}
            <div className="space-y-1">
              <Link
                href="/"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-3 text-[#aaaaaa] hover:text-white hover:bg-[#1a1a1f] rounded-lg transition-colors"
              >
                Home
              </Link>

              {/* Mobile Genre Accordion */}
              <div>
                <button
                  onClick={() => setMobileGenreOpen(!mobileGenreOpen)}
                  className="flex items-center justify-between w-full px-3 py-3 text-[#aaaaaa] hover:text-white hover:bg-[#1a1a1f] rounded-lg transition-colors"
                >
                  Genre
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${mobileGenreOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {mobileGenreOpen && (
                  <div className="grid grid-cols-2 gap-1 px-2 pb-2">
                    {GENRE_LIST.map((genre) => (
                      <Link
                        key={genre}
                        href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
                        onClick={() => {
                          setIsMenuOpen(false);
                          setMobileGenreOpen(false);
                        }}
                        className="px-3 py-2 text-sm text-[#aaaaaa] hover:text-[#ffbade] hover:bg-[#1a1a1f] rounded-md transition-colors"
                      >
                        {genre}
                      </Link>
                    ))}
                    <Link
                      href="/genre"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setMobileGenreOpen(false);
                      }}
                      className="col-span-2 px-3 py-2 text-sm text-[#ffbade] hover:bg-[#1a1a1f] rounded-md transition-colors text-center"
                    >
                      View all genres
                    </Link>
                  </div>
                )}
              </div>

              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-3 text-[#aaaaaa] hover:text-white hover:bg-[#1a1a1f] rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/watch-list"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-3 text-[#aaaaaa] hover:text-white hover:bg-[#1a1a1f] rounded-lg transition-colors"
              >
                Watch List
              </Link>
            </div>

            {/* Mobile Sign In */}
            <div className="mt-4 pt-4 border-t border-[#2a2a2e]">
              <button className="w-full py-3 text-sm font-medium text-[#0d0d0f] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-lg transition-colors">
                Sign In
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
