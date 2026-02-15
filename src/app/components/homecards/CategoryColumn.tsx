import { ChevronRight } from "lucide-react";
import { Anime } from "@/app/types";
import Link from "next/link";
import AnimeListItem from "./AnimeListItem";

interface CategoryData {
  title: string;
  items: Anime[];
  href: string;
}

interface CategoryColumnProps {
  category: CategoryData;
}

export default function CategoryColumn({ category }: CategoryColumnProps) {
  return (
    <div className="bg-[#16161a] rounded-lg p-4">
      <h3 className="text-lg font-semibold text-white mb-4">{category.title}</h3>

      <div className="divide-y divide-[#2a2a2e]">
        {category.items.slice(0, 5).map((anime) => (
          <AnimeListItem key={anime.id} anime={anime} />
        ))}
      </div>

      <Link
        href={category.href}
        className="flex items-center justify-center gap-1 mt-4 py-2 text-sm text-[#ffbade] hover:text-white transition-colors"
      >
        View more
        <ChevronRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
