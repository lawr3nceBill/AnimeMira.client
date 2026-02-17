"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, User } from "lucide-react";
import SidebarMenu from "./SidebarMenu";

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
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
            <div className="flex-1 max-w-lg mx-4">
              <form onSubmit={handleSearch} className="w-full">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search anime..."
                    className="w-full px-4 py-2.5 pr-10 bg-white/[0.06] text-white text-sm rounded-full border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#ffbade] transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Right: Watch List + Sign In */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/watch-list"
                className="hidden md:block px-4 py-2 text-sm text-white/60 hover:text-[#ffbade] transition-colors"
              >
                Watch List
              </Link>
              <Link
                href="/login"
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-[#111] bg-[#ffbade] hover:bg-[#ffa8ce] rounded-full transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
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
