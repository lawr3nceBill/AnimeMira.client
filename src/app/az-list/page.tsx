import { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import AZListClient from "./AZListClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

export const metadata: Metadata = {
  title: "A-Z Anime List",
  description: "Browse all anime alphabetically from A to Z. Find your favorite anime shows and movies organized by letter.",
  keywords: ["anime list", "a-z anime", "browse anime", "anime directory", "all anime"],
  openGraph: {
    title: "A-Z Anime List - Mira",
    description: "Browse all anime alphabetically from A to Z.",
    url: `${siteUrl}/az-list`,
    siteName: "Mira",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "A-Z Anime List - Mira",
    description: "Browse all anime alphabetically from A to Z.",
  },
  alternates: {
    canonical: `${siteUrl}/az-list`,
  },
};

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-[#ffbade]" />
    </div>
  );
}

export default function AZListPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AZListClient />
    </Suspense>
  );
}
