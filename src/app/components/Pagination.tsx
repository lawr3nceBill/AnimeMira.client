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
        className="flex items-center justify-center w-9 h-9 bg-[#2b2a3e] text-white rounded-lg hover:bg-[#403f59] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-white/[0.08]"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {pages.map((page, index) =>
        page === "..." ? (
          <span key={`ellipsis-${index}`} className="px-2 text-white/30">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page as number)}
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
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center justify-center w-9 h-9 bg-[#2b2a3e] text-white rounded-lg hover:bg-[#403f59] transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-white/[0.08]"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
