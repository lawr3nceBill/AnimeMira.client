import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you're looking for could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0d0d0f] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-[#ffbade] mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-[#aaaaaa] mb-8 max-w-md">
          The anime or page you&apos;re looking for doesn&apos;t exist or has
          been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#0d0d0f] font-semibold rounded-lg transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/search"
            className="px-6 py-3 bg-[#1a1a1f] hover:bg-[#242428] text-white font-medium rounded-lg border border-[#2a2a2e] transition-colors"
          >
            Search Anime
          </Link>
        </div>
      </div>
    </div>
  );
}
