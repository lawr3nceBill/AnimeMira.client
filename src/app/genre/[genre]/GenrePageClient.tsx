"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import Pagination from "@/app/components/Pagination";
import type { GenreApiResponse, SearchAnime } from "@/app/types";
import { env } from "@/config/env";

interface GenrePageClientProps {
  genre: string;
}

export default function GenrePageClient({ genre }: GenrePageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");

  const [results, setResults] = useState<SearchAnime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const displayName = decodeURIComponent(genre)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const fetchGenreAnime = useCallback(
    async (page: number) => {
      setIsLoading(true);
      try {
        const apiGenre = decodeURIComponent(genre).replace(/-/g, " ");
        const url = `${env.apiUrl}/genre/${encodeURIComponent(apiGenre)}?page=${page}`;
        const response = await fetch(url);
        const data: GenreApiResponse = await response.json();

        if (data.success && data.data) {
          setResults(data.data.response);
          setTotalPages(data.data.pageInfo.totalPages);
          setCurrentPage(data.data.pageInfo.currentPage);
        }
      } catch (error) {
        console.error("Genre fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [genre]
  );

  useEffect(() => {
    const page = pageParam ? parseInt(pageParam) : 1;
    fetchGenreAnime(page);
  }, [pageParam, fetchGenreAnime]);

  const handlePageChange = (page: number) => {
    router.push(`/genre/${genre}?page=${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#201f31]">
      <main className="max-w-[1800px] mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-[#aaaaaa] mb-2">
            <Link href="/genre" className="hover:text-white transition-colors">
              Genre
            </Link>
            <span>/</span>
            <span className="text-white">{displayName}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">
            {displayName} Anime
          </h1>
          {!isLoading && results.length > 0 && (
            <p className="text-sm text-[#aaaaaa] mt-1">
              Page {currentPage} of {totalPages}
            </p>
          )}
        </div>

        {/* Loading */}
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
              No anime found
            </h2>
            <p className="text-[#aaaaaa] mb-6">
              No anime found for the genre &quot;{displayName}&quot;
            </p>
            <Link
              href="/genre"
              className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#201f31] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
            >
              Browse all genres
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
