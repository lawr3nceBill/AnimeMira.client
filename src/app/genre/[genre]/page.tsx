import { Metadata } from "next";
import { Suspense } from "react";
import GenrePageClient from "./GenrePageClient";
import { Loader2 } from "lucide-react";

interface PageProps {
  params: Promise<{ genre: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { genre } = await params;
  const displayName = decodeURIComponent(genre)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    title: `${displayName} Anime`,
    description: `Browse ${displayName} anime. Watch the best ${displayName.toLowerCase()} anime online in HD quality.`,
  };
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
    </div>
  );
}

export default async function GenreDetailPage({ params }: PageProps) {
  const { genre } = await params;

  return (
    <Suspense fallback={<LoadingFallback />}>
      <GenrePageClient genre={genre} />
    </Suspense>
  );
}
