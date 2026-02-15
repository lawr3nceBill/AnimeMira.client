"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPageNumbers } from "@/hooks/usePagination";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className="flex justify-center items-center gap-2 mt-10">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center justify-center w-9 h-9 bg-[#1a1a1f] text-white rounded-lg hover:bg-[#242428] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-[#2a2a2e]"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {pages.map((page, index) =>
        page === "..." ? (
          <span key={`ellipsis-${index}`} className="px-2 text-[#666666]">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page as number)}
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
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center justify-center w-9 h-9 bg-[#1a1a1f] text-white rounded-lg hover:bg-[#242428] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-[#2a2a2e]"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
