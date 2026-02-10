"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, Loader2 } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import type { SearchApiResponse, SearchAnime } from "@/app/types";

export default function SearchResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q");
  const pageParam = searchParams.get("page");

  const [results, setResults] = useState<SearchAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchResults = useCallback(
    async (page: number) => {
      if (!query) return;

      setIsLoading(true);
      try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/search?keyword=${encodeURIComponent(
          query
        )}&page=${page}`;

        const response = await fetch(apiUrl);
        const data: SearchApiResponse = await response.json();

        if (data.success && data.data) {
          setResults(data.data.response);
          setTotalPages(data.data.pageInfo.totalPages);
          setCurrentPage(data.data.pageInfo.currentPage);
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [query]
  );

  useEffect(() => {
    const page = pageParam ? parseInt(pageParam) : 1;
    if (query) {
      fetchResults(page);
    }
  }, [query, pageParam, fetchResults]);

  const handlePageChange = (page: number) => {
    router.push(`/search?q=${encodeURIComponent(query || "")}&page=${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (!query) {
    return (
      <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
        <div className="text-center">
          <Search className="w-16 h-16 text-[#333] mx-auto mb-4" />
          <h1 className="text-xl text-white mb-2">No search query provided</h1>
          <p className="text-[#aaaaaa] mb-6">Enter a search term to find anime</p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#0d0d0f] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
          >
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      <main className="max-w-[1400px] mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-lg font-semibold text-white mb-1">
            Search results for: <span className="text-[#ffbade]">{query}</span>
          </h1>
          {!isLoading && results.length > 0 && (
            <p className="text-sm text-[#aaaaaa]">
              Page {currentPage} of {totalPages}
            </p>
          )}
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
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center w-9 h-9 bg-[#1a1a1f] text-white rounded-lg hover:bg-[#242428] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-[#2a2a2e]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Page Numbers */}
                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-2 text-[#666666]"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page as number)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? "bg-[#ffbade] text-[#0d0d0f]"
                          : "bg-[#1a1a1f] text-white hover:bg-[#242428] border border-[#2a2a2e]"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center w-9 h-9 bg-[#1a1a1f] text-white rounded-lg hover:bg-[#242428] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-[#2a2a2e]"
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
            <Search className="w-16 h-16 text-[#333] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">
              No results found
            </h2>
            <p className="text-[#aaaaaa] mb-6">
              Try searching with different keywords
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#0d0d0f] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
            >
              Go back home
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
