"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import AnimeCard from "@/app/components/homecards/AnimeCard";
import Pagination from "@/app/components/Pagination";
import type { SearchApiResponse, SearchAnime } from "@/app/types";
import { env } from "@/config/env";
import { CATEGORY_MAP } from "@/config/constants";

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
        const url = `${env.apiUrl}/${categoryInfo.apiQuery}?page=${page}`;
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
