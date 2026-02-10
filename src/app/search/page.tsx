import { Metadata } from "next";
import { Suspense } from "react";
import SearchResultsClient from "./SearchResultsClient";
import { Loader2 } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

interface PageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const { q: query, page = "1" } = await searchParams;

  if (!query) {
    return {
      title: "Search Anime",
      description: "Search for your favorite anime shows and movies on Mira.",
    };
  }

  const title = `Search: ${query}`;
  const description = `Search results for "${query}" on Mira. Find and watch anime online in HD quality.`;

  return {
    title,
    description,
    keywords: [query, "anime search", "find anime", "watch anime", "anime streaming"],
    openGraph: {
      title: `${title} - Mira`,
      description,
      url: `${siteUrl}/search?q=${encodeURIComponent(query)}&page=${page}`,
      siteName: "Mira",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `${title} - Mira`,
      description,
    },
    alternates: {
      canonical: `${siteUrl}/search?q=${encodeURIComponent(query)}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SearchResultsClient />
    </Suspense>
  );
}
