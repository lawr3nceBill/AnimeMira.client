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
    <div className="py-2">
      <h3 className="text-[22px] font-semibold text-[#ffbade] mb-4">
        {category.title}
      </h3>

      <div>
        {category.items.slice(0, 5).map((anime) => (
          <div key={anime.id} className="border-b border-white/[0.075]">
            <AnimeListItem anime={anime} />
          </div>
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
