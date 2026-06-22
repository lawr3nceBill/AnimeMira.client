"use client";

import { Anime, TrendingAnime } from "@/app/types";
import TrendingCarousel from "./TrendingCarousel";
import CategoryColumn from "./CategoryColumn";

interface TrendingProps {
  trending?: TrendingAnime[];
  topAiring?: Anime[];
  mostPopular?: Anime[];
  newReleases?: Anime[];
  latestCompleted?: Anime[];
}

export default function Trending({
  trending,
  topAiring,
  mostPopular,
  newReleases,
  latestCompleted,
}: TrendingProps) {
  const trendingAnime = trending?.slice(0, 10) || [];

  const categories = [
    { title: "Top Airing", items: topAiring || [], href: "/category/top-airing" },
    { title: "Most Popular", items: mostPopular || [], href: "/category/most-popular" },
    { title: "New Releases", items: newReleases || [], href: "/category/new-anime" },
    { title: "Latest Completed", items: latestCompleted || [], href: "/category/latest-completed" },
  ];

  if (categories.every((cat) => cat.items.length === 0) && trendingAnime.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-[#201f31] py-8">
      <div className="max-w-[1800px] mx-auto px-4">
        <TrendingCarousel trendingAnime={trendingAnime} />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {categories.map((category) => (
            <CategoryColumn key={category.title} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
