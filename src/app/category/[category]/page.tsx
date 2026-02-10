import { Metadata } from "next";
import { Suspense } from "react";
import CategoryPageClient from "./CategoryPageClient";
import { Loader2 } from "lucide-react";

interface PageProps {
  params: Promise<{ category: string }>;
}

const CATEGORY_TITLES: Record<string, string> = {
  "top-airing": "Top Airing",
  "most-popular": "Most Popular",
  "most-favorite": "Most Favorite",
  "latest-completed": "Latest Completed",
  "latest-episode": "Latest Episode",
  "new-anime": "New Anime",
  "top-upcoming": "Top Upcoming",
  "subbed-anime": "Subbed Anime",
  "dubbed-anime": "Dubbed Anime",
  movie: "Movies",
  tv: "TV Series",
  ova: "OVA",
  ona: "ONA",
  special: "Specials",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const title = CATEGORY_TITLES[category] ?? category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    title: `${title} Anime`,
    description: `Browse ${title} anime. Watch the best ${title.toLowerCase()} anime online in HD quality.`,
  };
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
    </div>
  );
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;

  return (
    <Suspense fallback={<LoadingFallback />}>
      <CategoryPageClient category={category} />
    </Suspense>
  );
}
