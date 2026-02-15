"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Loader2 } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import Pagination from "@/app/components/Pagination";
import type { SearchApiResponse, SearchAnime } from "@/app/types";
import { env } from "@/config/env";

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
        const apiUrl = `${env.apiUrl}/search?keyword=${encodeURIComponent(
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

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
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
