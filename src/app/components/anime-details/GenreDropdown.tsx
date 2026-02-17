"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

interface GenreDropdownProps {
  genres: string[];
}

export default function GenreDropdown({ genres }: GenreDropdownProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative mb-6">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex items-center gap-2 px-4 py-2.5 bg-[#2b2a3e] hover:bg-[#403f59] text-white text-sm rounded-lg border border-white/[0.08] transition-colors min-w-[180px]"
      >
        <span className="text-[#aaaaaa]">Select Genre</span>
        <ChevronDown
          className={`w-4 h-4 text-[#aaaaaa] ml-auto transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Genre list"
          className="absolute top-full left-0 mt-1 w-56 max-h-60 overflow-y-auto bg-[#2b2a3e] border border-white/[0.08] rounded-lg shadow-xl z-30"
        >
          {genres.map((genre, index) => (
            <button
              key={index}
              role="option"
              aria-selected={false}
              onClick={() => {
                setOpen(false);
                router.push(`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`);
              }}
              className="w-full text-left px-4 py-2.5 text-sm text-[#aaaaaa] hover:bg-[#403f59] hover:text-white transition-colors"
            >
              {genre}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
