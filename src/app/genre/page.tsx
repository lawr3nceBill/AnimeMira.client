import { Metadata } from "next";
import Link from "next/link";
import { HomeData } from "@/app/types";
import { env } from "@/config/env";

export const metadata: Metadata = {
  title: "Browse by Genre",
  description: "Browse anime by genre. Find action, romance, comedy, fantasy and more.",
};

const FALLBACK_GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Ecchi", "Fantasy",
  "Horror", "Isekai", "Mahou Shoujo", "Mecha", "Music", "Mystery",
  "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports",
  "Supernatural", "Thriller",
];

async function getGenres(): Promise<string[]> {
  try {
    const res = await fetch(`${env.apiUrl}/home`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const response = await res.json();
      const data: HomeData = response.data;
      if (data.genres && data.genres.length > 0) {
        return data.genres.map((g) => g.name).filter(Boolean);
      }
    }
  } catch {
    // fall through to fallback
  }
  return FALLBACK_GENRES;
}

export default async function GenrePage() {
  const genres = await getGenres();

  return (
    <div className="min-h-screen bg-[#201f31]">
      <main className="max-w-[1800px] mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-8">Browse by Genre</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {genres.map((genre) => (
            <Link
              key={genre}
              href={`/genre/${genre.toLowerCase().replace(/\s+/g, "-")}`}
              className="px-4 py-4 bg-[#2b2a3e] hover:bg-[#403f59] text-[#aaaaaa] hover:text-[#ffbade] text-sm font-medium rounded-lg border border-white/[0.08] transition-colors text-center"
            >
              {genre}
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
