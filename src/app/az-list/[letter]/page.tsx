import { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import AZListClient from "../AZListClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

// Valid letters for static generation
const VALID_LETTERS = [
  "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m",
  "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z",
  "other", // For numbers and symbols (#)
];

interface PageProps {
  params: Promise<{ letter: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { letter } = await params;
  const normalizedLetter = letter.toLowerCase();

  const displayLetter = normalizedLetter === "other"
    ? "Numbers & Symbols"
    : normalizedLetter.toUpperCase();

  const title = `Anime Starting with ${displayLetter}`;
  const description = normalizedLetter === "other"
    ? "Browse anime titles starting with numbers and special characters."
    : `Browse all anime titles starting with the letter ${displayLetter}.`;

  return {
    title,
    description,
    keywords: [
      `anime ${displayLetter}`,
      "anime list",
      "browse anime",
      `anime starting with ${displayLetter}`,
    ],
    openGraph: {
      title: `${title} - Mira`,
      description,
      url: `${siteUrl}/az-list/${normalizedLetter}`,
      siteName: "Mira",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `${title} - Mira`,
      description,
    },
    alternates: {
      canonical: `${siteUrl}/az-list/${normalizedLetter}`,
    },
  };
}

// Generate static params for all valid letters
export async function generateStaticParams() {
  return VALID_LETTERS.map((letter) => ({
    letter,
  }));
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
    </div>
  );
}

export default async function AZListLetterPage({ params }: PageProps) {
  const { letter } = await params;

  return (
    <Suspense fallback={<LoadingFallback />}>
      <AZListClient initialLetter={letter} />
    </Suspense>
  );
}
