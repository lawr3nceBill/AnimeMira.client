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
        className="flex items-center gap-2 px-4 py-2.5 bg-[#1a1a1f] hover:bg-[#242428] text-white text-sm rounded-lg border border-[#2a2a2e] transition-colors min-w-[180px]"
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
          className="absolute top-full left-0 mt-1 w-56 max-h-60 overflow-y-auto bg-[#1a1a1f] border border-[#2a2a2e] rounded-lg shadow-xl z-30"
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
              className="w-full text-left px-4 py-2.5 text-sm text-[#aaaaaa] hover:bg-[#242428] hover:text-white transition-colors"
            >
              {genre}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
