"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Trash2, Play, Captions, Mic } from "lucide-react";
import { useWatchlist } from "@/hooks/useWatchlist";
import { useAuth } from "@/app/context/AuthContext";

export default function WatchListPage() {
  const { user, loading: authLoading } = useAuth();
  const { watchlist, loading, toggle } = useWatchlist();
  const [removing, setRemoving] = useState<string | null>(null);

  const handleRemove = async (animeId: string, title: string, poster: string, type?: string, episodes?: { sub: number; dub: number }) => {
    setRemoving(animeId);
    await toggle({ animeId, title, poster, type, episodes });
    setRemoving(null);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#201f31] pt-[70px] flex items-center justify-center">
        <div className="text-white/40 text-sm">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#201f31] pt-[70px] flex flex-col items-center justify-center gap-4">
        <Bookmark className="w-12 h-12 text-white/20" />
        <h1 className="text-white text-xl font-semibold">Your Watch List</h1>
        <p className="text-white/40 text-sm">Sign in to save and manage your anime list.</p>
        <Link
          href="/login"
          className="mt-2 px-6 py-2.5 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full transition-colors text-sm"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#201f31] pt-[70px]">
      <div className="max-w-[1400px] mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Bookmark className="w-6 h-6 text-[#ffbade]" />
          <h1 className="text-white text-2xl font-bold">Watch List</h1>
          {watchlist.length > 0 && (
            <span className="ml-1 px-2.5 py-0.5 bg-white/10 text-white/50 text-xs rounded-full">
              {watchlist.length}
            </span>
          )}
        </div>

        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Bookmark className="w-14 h-14 text-white/10" />
            <p className="text-white/40 text-sm">Your watch list is empty.</p>
            <Link
              href="/"
              className="mt-1 px-5 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full transition-colors text-sm"
            >
              Browse Anime
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {watchlist.map((entry) => (
              <div key={entry.animeId} className="group relative flex flex-col">
                {/* Poster */}
                <Link href={`/anime/${entry.animeId}`} className="relative block">
                  <div className="relative w-full rounded-lg overflow-hidden" style={{ paddingBottom: "148%" }}>
                    <Image
                      src={entry.poster}
                      alt={entry.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      unoptimized
                    />
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-[#ffbade] flex items-center justify-center">
                        <Play className="w-4 h-4 text-[#111] fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>

                  {/* Episode badges */}
                  {entry.episodes && (
                    <div className="absolute bottom-2 left-2 flex gap-1">
                      {entry.episodes.sub > 0 && (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-[#b0e3af] text-[#111] text-[10px] font-semibold rounded">
                          <Captions className="w-2.5 h-2.5" />
                          {entry.episodes.sub}
                        </span>
                      )}
                      {entry.episodes.dub > 0 && (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-[#B9E7FF] text-[#111] text-[10px] font-semibold rounded">
                          <Mic className="w-2.5 h-2.5" />
                          {entry.episodes.dub}
                        </span>
                      )}
                    </div>
                  )}
                </Link>

                {/* Title + Remove */}
                <div className="mt-2 flex items-start justify-between gap-1">
                  <Link
                    href={`/anime/${entry.animeId}`}
                    className="text-white/80 text-xs font-medium leading-tight line-clamp-2 hover:text-[#ffbade] transition-colors flex-1"
                  >
                    {entry.title}
                  </Link>
                  <button
                    onClick={() => handleRemove(entry.animeId, entry.title, entry.poster, entry.type, entry.episodes)}
                    disabled={removing === entry.animeId}
                    className="shrink-0 p-1 text-white/30 hover:text-red-400 transition-colors disabled:opacity-40"
                    title="Remove from list"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {entry.type && (
                  <span className="text-white/30 text-[10px] mt-0.5">{entry.type}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
