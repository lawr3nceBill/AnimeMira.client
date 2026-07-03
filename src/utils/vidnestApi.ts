// ============================================
// VidNest streaming adapter
// ============================================
// VidNest (vidnest.fun) is a public embed service — unlike MegaPlay (which
// self-blanks unless the embedding domain is on its partner allowlist), its
// player is built to be iframed from anywhere: no framing headers, no domain
// check, verified playing 1080p cross-origin. So it needs no proxy and no
// custom player — it renders as an <iframe> like the hianime servers.
//
// Its value over the hianime servers is addressing: episodes are looked up by
// AniList id (/anime/<anilistId>/<ep>/<sub|dub>), whose numbering is correct
// where hianime's own episode lists sometimes aren't. We bridge the hianime
// slug to the AniList id by title search, the same approach anilistApi.ts
// uses for characters.
//
// Categories: sub/dub only (no hsub). Availability is optimistic — VidNest
// serves its player shell for any id and shows its own error inside the frame
// when an episode is missing.

import type { StreamData } from "@/app/types";

export const VIDNEST_SERVERS = ["vidnest"] as const;
export type VidnestServer = (typeof VIDNEST_SERVERS)[number];

export const isVidnestServer = (server: string): server is VidnestServer =>
  (VIDNEST_SERVERS as readonly string[]).includes(server);

const VIDNEST_ANIME_BASE = "https://vidnest.fun/anime";

// ── AniList id bridge ─────────────────────────────────────────────────────

interface AniListIds {
  anilist: number | null;
  mal: number | null;
}

// Keyed by hianime slug (stable across renders; titles are not).
const idCache = new Map<string, AniListIds>();

async function searchAniList(title: string): Promise<AniListIds | null> {
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: `query ($search: String) { Media(search: $search, type: ANIME) { id idMal } }`,
      variables: { search: title },
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const media = json?.data?.Media;
  return media ? { anilist: media.id ?? null, mal: media.idMal ?? null } : null;
}

async function resolveIds(
  animeId: string,
  title: string,
  altTitle?: string
): Promise<AniListIds> {
  const cached = idCache.get(animeId);
  if (cached) return cached;

  let ids: AniListIds | null = null;
  try {
    ids = await searchAniList(title);
    if (!ids?.anilist && altTitle && altTitle !== title) {
      ids = await searchAniList(altTitle);
    }
  } catch {
    ids = null;
  }

  const resolved = ids ?? { anilist: null, mal: null };
  // Only cache hits — a transient AniList failure shouldn't stick for the session.
  if (resolved.anilist !== null) idCache.set(animeId, resolved);
  return resolved;
}

// ── Sources ───────────────────────────────────────────────────────────────

export async function getVidnestSources(params: {
  animeId: string;
  title: string;
  altTitle?: string;
  ep: number;
  server: VidnestServer;
  category: "sub" | "dub" | "hsub";
}): Promise<StreamData | null> {
  const { animeId, title, altTitle, ep, server, category } = params;
  if (category === "hsub" || !title) return null;

  const ids = await resolveIds(animeId, title, altTitle);
  if (!ids.anilist) return null;

  return {
    id: `${animeId}-ep-${ep}`,
    type: category,
    link: {
      file: `${VIDNEST_ANIME_BASE}/${ids.anilist}/${ep}/${category}`,
      type: "iframe",
    },
    tracks: [],
    server,
  };
}
