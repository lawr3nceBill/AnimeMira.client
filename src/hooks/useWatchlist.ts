"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/app/context/AuthContext";

interface WatchlistEntry {
  animeId: string;
  title: string;
  poster: string;
  type?: string;
  episodes?: { sub: number; dub: number };
  addedAt: string;
}

export function useWatchlist() {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWatchlist = useCallback(async () => {
    if (!user) { setWatchlist([]); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/watchlist");
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data.watchlist ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const isInList = useCallback(
    (animeId: string) => watchlist.some((e) => e.animeId === animeId),
    [watchlist]
  );

  const toggle = useCallback(
    async (anime: { animeId: string; title: string; poster: string; type?: string; episodes?: { sub: number; dub: number } }) => {
      if (!user) return false;

      if (isInList(anime.animeId)) {
        // Remove
        const res = await fetch(`/api/watchlist/${anime.animeId}`, { method: "DELETE" });
        if (res.ok) {
          setWatchlist((prev) => prev.filter((e) => e.animeId !== anime.animeId));
          return false;
        }
      } else {
        // Add
        const res = await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(anime),
        });
        if (res.ok) {
          const data = await res.json();
          setWatchlist((prev) => [data.entry, ...prev]);
          return true;
        }
      }
      return isInList(anime.animeId);
    },
    [user, isInList]
  );

  return { watchlist, loading, isInList, toggle, refetch: fetchWatchlist };
}
