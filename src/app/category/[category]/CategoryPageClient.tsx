"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import type { SearchApiResponse, SearchAnime } from "@/app/types";

const CATEGORY_MAP: Record<string, { title: string; apiQuery: string }> = {
  "top-airing": { title: "Top Airing", apiQuery: "top-airing" },
  "most-popular": { title: "Most Popular", apiQuery: "most-popular" },
  "most-favorite": { title: "Most Favorite", apiQuery: "most-favorite" },
  "latest-completed": { title: "Latest Completed", apiQuery: "completed" },
  "latest-episode": { title: "Latest Episode", apiQuery: "recently-updated" },
  "new-anime": { title: "New Anime", apiQuery: "recently-added" },
  "top-upcoming": { title: "Top Upcoming", apiQuery: "top-upcoming" },
  "subbed-anime": { title: "Subbed Anime", apiQuery: "subbed-anime" },
  "dubbed-anime": { title: "Dubbed Anime", apiQuery: "dubbed-anime" },
  movie: { title: "Movies", apiQuery: "movie" },
  tv: { title: "TV Series", apiQuery: "tv" },
  ova: { title: "OVA", apiQuery: "ova" },
  ona: { title: "ONA", apiQuery: "ona" },
  special: { title: "Specials", apiQuery: "special" },
};

interface CategoryPageClientProps {
  category: string;
}

export default function CategoryPageClient({ category }: CategoryPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");

  const [results, setResults] = useState<SearchAnime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const categoryInfo = CATEGORY_MAP[category];
  const title = categoryInfo?.title ?? category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const fetchCategoryAnime = useCallback(
    async (page: number) => {
      if (!categoryInfo) return;
      setIsLoading(true);
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/${categoryInfo.apiQuery}?page=${page}`;
        const response = await fetch(url);
        const data: SearchApiResponse = await response.json();

        if (data.success && data.data) {
          setResults(data.data.response);
          setTotalPages(data.data.pageInfo.totalPages);
          setCurrentPage(data.data.pageInfo.currentPage);
        }
      } catch (error) {
        console.error("Category fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [category, categoryInfo]
  );

  useEffect(() => {
    const page = pageParam ? parseInt(pageParam) : 1;
    fetchCategoryAnime(page);
  }, [pageParam, fetchCategoryAnime]);

  const handlePageChange = (page: number) => {
    router.push(`/category/${category}?page=${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push("...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...");
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, "...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
      pages.push("...", totalPages);
    }

    return pages;
  };

  if (!categoryInfo) {
    return (
      <div className="min-h-screen bg-[#0d0d0f]">
        <main className="max-w-[1400px] mx-auto px-4 py-8">
          <div className="text-center py-20">
            <Search className="w-16 h-16 text-[#333] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">
              Category not found
            </h2>
            <p className="text-[#aaaaaa] mb-6">
              The category &quot;{title}&quot; does not exist.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#0d0d0f] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
            >
              Go home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      <main className="max-w-[1400px] mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-[#aaaaaa] mb-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">{title}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center w-9 h-9 bg-[#1a1a1f] text-white rounded-lg hover:bg-[#242428] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-[#2a2a2e]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-[#666666]">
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
              No anime found
            </h2>
            <p className="text-[#aaaaaa] mb-6">
              No anime found for &quot;{title}&quot;
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 bg-[#ffbade] text-[#0d0d0f] font-medium rounded-lg hover:bg-[#ffa8ce] transition-colors"
            >
              Go home
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
