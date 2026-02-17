"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, ListOrdered } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import type { AZListApiResponse, SearchAnime } from "@/app/types";
import { env } from "@/config/env";

// ============================================
// Constants
// ============================================

const ALPHABET = [
  "All",
  "#",
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
] as const;

type Letter = (typeof ALPHABET)[number];

// ============================================
// Helper Functions
// ============================================

/**
 * Get the API path for a given letter
 */
function getApiPath(letter: Letter): string {
  if (letter === "All") return "/az-list/all";
  if (letter === "#") return "/az-list/other";
  return `/az-list/${letter.toLowerCase()}`;
}

/**
 * Get the route path for a given letter
 */
function getRoutePath(letter: Letter): string {
  if (letter === "All") return "/az-list";
  if (letter === "#") return "/az-list/other";
  return `/az-list/${letter.toLowerCase()}`;
}

/**
 * Parse letter from URL path
 */
function getLetterFromPath(pathname: string): Letter {
  const segments = pathname.split("/");
  const letterSegment = segments[segments.length - 1];

  if (letterSegment === "az-list" || !letterSegment) return "All";
  if (letterSegment === "other") return "#";

  const upperLetter = letterSegment.toUpperCase();
  if (ALPHABET.includes(upperLetter as Letter)) {
    return upperLetter as Letter;
  }

  return "All";
}

/**
 * Generate pagination numbers with ellipsis
 */
function getPageNumbers(currentPage: number, totalPages: number): (number | "...")[] {
  const pages: (number | "...")[] = [];
  const maxVisible = 5;

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else if (currentPage <= 3) {
    for (let i = 1; i <= 4; i++) pages.push(i);
    pages.push("...");
    pages.push(totalPages);
  } else if (currentPage >= totalPages - 2) {
    pages.push(1);
    pages.push("...");
    for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    pages.push("...");
    for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
    pages.push("...");
    pages.push(totalPages);
  }

  return pages;
}

// ============================================
// Component
// ============================================

interface AZListClientProps {
  initialLetter?: string;
}

export default function AZListClient({ initialLetter }: AZListClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");

  // State
  const [results, setResults] = useState<SearchAnime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Determine active letter from URL or prop
  const activeLetter = initialLetter
    ? (initialLetter === "other" ? "#" : initialLetter.toUpperCase() as Letter)
    : getLetterFromPath(pathname);

  // Fetch anime list
  const fetchAnimeList = useCallback(async (letter: Letter, page: number) => {
    setIsLoading(true);
    try {
      const apiPath = getApiPath(letter);
      // Build URL with optional page parameter
      const pageQuery = page > 1 ? `?page=${page}` : "";
      const apiUrl = `${env.apiUrl}${apiPath}${pageQuery}`;

      const response = await fetch(apiUrl);
      const data: AZListApiResponse = await response.json();

      if (data.success && data.data) {
        setResults(data.data.response);
        setTotalPages(data.data.pageInfo?.totalPages ?? 1);
        setCurrentPage(data.data.pageInfo?.currentPage ?? 1);
      } else {
        setResults([]);
        setTotalPages(1);
        setCurrentPage(1);
      }
    } catch (error) {
      console.error("A-Z List fetch error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount and when letter/page changes
  useEffect(() => {
    const page = pageParam ? parseInt(pageParam, 10) : 1;
    fetchAnimeList(activeLetter, page);
  }, [activeLetter, pageParam, fetchAnimeList]);

  // Handle letter selection
  const handleLetterClick = (letter: Letter) => {
    router.push(getRoutePath(letter));
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    const basePath = getRoutePath(activeLetter);
    router.push(`${basePath}?page=${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#201f31]">
      <main className="max-w-[1800px] mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <ListOrdered className="w-7 h-7 text-[#ffbade]" />
            A-Z List
          </h1>
          <p className="text-sm text-[#aaaaaa] mt-1">
            Browse anime alphabetically
          </p>
        </div>

        {/* Letter Navigation */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {ALPHABET.map((letter) => (
              <button
                key={letter}
                onClick={() => handleLetterClick(letter)}
                className={`min-w-[40px] h-10 px-3 rounded-lg text-sm font-medium transition-colors ${
                  activeLetter === letter
                    ? "bg-[#ffbade] text-[#201f31]"
                    : "bg-[#2b2a3e] text-white hover:bg-[#403f59] border border-white/[0.08]"
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        {/* Current Selection Info */}
        <div className="mb-6">
          <p className="text-sm text-[#aaaaaa]">
            Showing anime starting with:{" "}
            <span className="text-[#ffbade] font-medium">
              {activeLetter === "All" ? "All Letters" : activeLetter === "#" ? "Numbers/Symbols" : activeLetter}
            </span>
            {!isLoading && results.length > 0 && (
              <span className="ml-2">
                • Page {currentPage} of {totalPages}
              </span>
            )}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && results.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center w-9 h-9 bg-[#2b2a3e] text-white rounded-lg hover:bg-[#403f59] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-white/[0.08]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {getPageNumbers(currentPage, totalPages).map((page, index) =>
                  page === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-white/30">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? "bg-[#ffbade] text-[#201f31]"
                          : "bg-[#2b2a3e] text-white hover:bg-[#403f59] border border-white/[0.08]"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center w-9 h-9 bg-[#2b2a3e] text-white rounded-lg hover:bg-[#403f59] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-white/[0.08]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}

        {/* No Results */}
        {!isLoading && results.length === 0 && (
          <div className="text-center py-20">
            <ListOrdered className="w-16 h-16 text-[#333] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">
              No anime found
            </h2>
            <p className="text-[#aaaaaa] mb-6">
              No anime found starting with &quot;{activeLetter}&quot;
            </p>
            <Link
              href="/az-list"
              className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#201f31] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
            >
              View all anime
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
