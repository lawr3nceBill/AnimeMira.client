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
    <div className="min-h-screen bg-[#201f31] flex items-center justify-center px-4">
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
            className="px-7 py-3 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/search"
            className="px-7 py-3 bg-[#3a3951] hover:bg-[#403f59] text-white font-medium rounded-full transition-colors"
          >
            Search Anime
          </Link>
        </div>
      </div>
    </div>
  );
}
