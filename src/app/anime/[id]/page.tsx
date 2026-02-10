import { Metadata } from "next";
import { notFound } from "next/navigation";
import AnimeDetailsClient from "./AnimeDetailsClient";
import { AnimeDetails, AnimeApiResponse } from "@/app/types";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

interface PageProps {
  params: Promise<{ id: string }>;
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const animeData = await getAnimeData(id);

  if (!animeData) {
    return {
      title: "Anime Not Found",
      description: "The anime you're looking for could not be found.",
    };
  }

  const title = animeData.title;
  const description =
    animeData.synopsis?.slice(0, 160) ||
    `Watch ${animeData.title} online. ${animeData.type} with ${animeData.episodes.eps} episodes.`;

  return {
    title,
    description,
    keywords: [
      animeData.title,
      ...(animeData.alternativeTitle ? [animeData.alternativeTitle] : []),
      ...animeData.genres,
      "watch anime",
      "anime streaming",
    ],
    openGraph: {
      title: `${title} - Watch on Mira`,
      description,
      url: `${siteUrl}/anime/${id}`,
      siteName: "Mira",
      images: [
        {
          url: animeData.poster,
          width: 300,
          height: 450,
          alt: animeData.title,
        },
      ],
      type: "video.tv_show",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - Watch on Mira`,
      description,
      images: [animeData.poster],
    },
    alternates: {
      canonical: `${siteUrl}/anime/${id}`,
    },
  };
}

function generateAnimeJsonLd(animeData: AnimeDetails, animeId: string) {
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: animeData.title,
    alternateName: animeData.alternativeTitle || undefined,
    description: animeData.synopsis,
    image: animeData.poster,
    genre: animeData.genres,
    numberOfEpisodes: animeData.episodes.eps,
    datePublished: animeData.aired?.from,
    productionCompany: animeData.studios
      ? {
          "@type": "Organization",
          name: animeData.studios,
        }
      : undefined,
    aggregateRating: animeData.MAL_score
      ? {
          "@type": "AggregateRating",
          ratingValue: animeData.MAL_score,
          bestRating: "10",
          worstRating: "1",
          ratingCount: 1000,
        }
      : undefined,
    url: `${siteUrl}/anime/${animeId}`,
    potentialAction: {
      "@type": "WatchAction",
      target: `${siteUrl}/anime/${animeId}/watch?ep=1&type=sub`,
    },
  };
}

export default async function AnimeDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const animeData = await getAnimeData(id);

  if (!animeData) {
    notFound();
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateAnimeJsonLd(animeData, id)),
        }}
      />
      <AnimeDetailsClient animeData={animeData} animeId={id} />
    </>
  );
}
