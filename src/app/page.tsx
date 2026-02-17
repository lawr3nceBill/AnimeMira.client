import SpotlightCarousel from "./components/homecards/SpotlightCarousel";
import Trending from "./components/homecards/Trending";
import AnimeCard from "./components/homecards/AnimeCard";
import TopTenSidebar from "./components/homecards/TopTenSidebar";
import Schedule from "./components/homecards/Schedule";
import ContinueWatching from "./components/homecards/ContinueWatching";
import { HomeData, SectionHeaderProps } from "@/app/types";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { env } from "@/config/env";

async function getHomeData(): Promise<HomeData> {
  const res = await fetch(`${env.apiUrl}/home`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch anime data");
  }

  const response = await res.json();
  return response.data;
}

function SectionHeader({ title, href }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-4 mb-5">
      <h2 className="text-[22px] font-semibold text-[#ffbade]">{title}</h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-sm text-[#aaaaaa] hover:text-[#ffbade] transition-colors"
        >
          View more
          <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const data = await getHomeData();

  return (
    <div className="min-h-screen bg-[#201f31]">
      {/* Spotlight Carousel */}
      <SpotlightCarousel spotlight={data.spotlight} />

      {/* Trending Section */}
      <Trending
        trending={data.trending}
        topAiring={data.topAiring}
        mostPopular={data.mostPopular}
        mostFavorite={data.mostFavorite}
        latestCompleted={data.latestCompleted}
      />

      {/* Main Content Area */}
      <main className="max-w-[1800px] mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Left Content - Main Grid Sections */}
          <div className="flex-1 min-w-0">
            {/* Continue Watching Section */}
            <ContinueWatching />

            {/* Latest Episode Section */}
            <section className="mb-10">
              <SectionHeader title="Latest Episode" href="/category/latest-episode" />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {data.latestEpisode?.slice(0, 12).map((anime) => (
                  <AnimeCard key={anime.id} anime={anime} />
                ))}
              </div>
            </section>

            {/* New Anime Section */}
            <section className="mb-10">
              <SectionHeader title="New Anime" href="/category/new-anime" />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {data.newAdded?.slice(0, 12).map((anime) => (
                  <AnimeCard key={anime.id} anime={anime} />
                ))}
              </div>
            </section>

            {/* Estimated Schedule Section */}
            <section className="mb-10">
              <Schedule />
            </section>
          </div>

          {/* Right Sidebar - Top 10 */}
          <div className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-[86px]">
              <TopTenSidebar topTen={data.topTen} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
