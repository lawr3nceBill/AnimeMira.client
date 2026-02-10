import { Metadata } from "next";
import { Suspense } from "react";
import WatchPageClient from "./WatchPageClient";
import { AnimeDetails, AnimeApiResponse } from "@/app/types";
import { Loader2 } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ep?: string; type?: string }>;
}

async function getAnimeData(id: string): Promise<AnimeDetails | null> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/anime/${id}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      return null;
    }

    const result: AnimeApiResponse = await response.json();

    if (result.success && result.data) {
      return result.data;
    }

    return null;
  } catch (error) {
    console.error("Error fetching anime data:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { ep = "1", type = "sub" } = await searchParams;
  const animeData = await getAnimeData(id);

  if (!animeData) {
    return {
      title: "Watch Episode",
      description: "Watch anime episodes online.",
    };
  }

  const title = `${animeData.title} Episode ${ep}`;
  const description = `Watch ${animeData.title} Episode ${ep} ${type.toUpperCase()} online in HD quality. ${animeData.synopsis?.slice(0, 100) || ""}`;

  return {
    title,
    description,
    keywords: [
      `${animeData.title} episode ${ep}`,
      `watch ${animeData.title}`,
      `${animeData.title} ${type}`,
      ...animeData.genres,
      "watch anime",
      "anime streaming",
    ],
    openGraph: {
      title: `${title} - Watch on Mira`,
      description,
      url: `${siteUrl}/anime/${id}/watch?ep=${ep}&type=${type}`,
      siteName: "Mira",
      images: [
        {
          url: animeData.poster,
          width: 300,
          height: 450,
          alt: `${animeData.title} Episode ${ep}`,
        },
      ],
      type: "video.episode",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - Watch on Mira`,
      description,
      images: [animeData.poster],
    },
    alternates: {
      canonical: `${siteUrl}/anime/${id}/watch?ep=${ep}&type=${type}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

function generateEpisodeJsonLd(
  animeData: AnimeDetails,
  animeId: string,
  episode: string,
  type: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "TVEpisode",
    name: `${animeData.title} - Episode ${episode}`,
    episodeNumber: parseInt(episode),
    partOfSeries: {
      "@type": "TVSeries",
      name: animeData.title,
      url: `${siteUrl}/anime/${animeId}`,
    },
    image: animeData.poster,
    description: `Watch ${animeData.title} Episode ${episode} online.`,
    potentialAction: {
      "@type": "WatchAction",
      target: `${siteUrl}/anime/${animeId}/watch?ep=${episode}&type=${type}`,
    },
    url: `${siteUrl}/anime/${animeId}/watch?ep=${episode}&type=${type}`,
  };
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#ffbade] mx-auto mb-4" />
        <p className="text-[#aaaaaa]">Loading episode...</p>
      </div>
    </div>
  );
}

export default async function WatchPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { ep = "1", type = "sub" } = await searchParams;
  const animeData = await getAnimeData(id);

  return (
    <>
      {animeData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              generateEpisodeJsonLd(animeData, id, ep, type)
            ),
          }}
        />
      )}
      <Suspense fallback={<LoadingFallback />}>
        <WatchPageClient animeId={id} initialAnimeInfo={animeData} />
      </Suspense>
    </>
  );
}
