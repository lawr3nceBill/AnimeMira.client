// ============================================
// Anixo (MegaPlay) streaming adapter
// ============================================
// The Shirayuki anixo provider (`/api/v2/anixo/*`) scrapes MegaPlay embeds and
// returns a real m3u8 plus subtitle tracks and intro/outro skip times — unlike
// the hianime servers, which are iframe-only embeds. That makes it the source
// for the custom hls.js player.
//
// MegaPlay addresses anime by AniList id (server "megaplay", route ani) or MAL
// id (server "megaplay-mal", route mal) — NOT hianime slugs — so we bridge by
// AniList title search, the same approach anilistApi.ts uses for characters.
// One query returns both ids.
//
// The video CDN (mewstream/ovexa) requires `Referer: https://megaplay.buzz/`
// and 403s anything else, so the m3u8 must go through the CORS proxy; the
// Player already does that with the `referer` we return on StreamData.
// Categories: sub/dub only (no hsub).

import { env } from "@/config/env";
import type { StreamData } from "@/app/types";

export const ANIXO_SERVERS = ["megaplay", "megaplay-mal"] as const;
export type AnixoServer = (typeof ANIXO_SERVERS)[number];

export const isAnixoServer = (server: string): server is AnixoServer =>
  (ANIXO_SERVERS as readonly string[]).includes(server);

const MEGAPLAY_REFERER = "https://megaplay.buzz/";

// Same Shirayuki deployment as the hianime provider, different provider path.
const anixoBase = env.apiUrl.replace(/\/hianime\/?$/, "/anixo");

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

interface RawAnixoTrack {
  file: string;
  label?: string;
  kind?: string;
  default?: boolean;
}

interface RawAnixoSources {
  sources?: { m3u8: string; type?: string }[];
  tracks?: RawAnixoTrack[];
  intro?: { start: number; end: number } | null;
  outro?: { start: number; end: number } | null;
}

export async function getAnixoSources(params: {
  animeId: string;
  title: string;
  altTitle?: string;
  ep: number;
  server: AnixoServer;
  category: "sub" | "dub" | "hsub";
}): Promise<StreamData | null> {
  const { animeId, title, altTitle, ep, server, category } = params;
  if (category === "hsub" || !title) return null;

  const ids = await resolveIds(animeId, title, altTitle);
  const mediaId = server === "megaplay-mal" ? ids.mal : ids.anilist;
  if (!mediaId) return null;

  const res = await fetch(
    `${anixoBase}/episode/sources?animeEpisodeId=${mediaId}:${ep}&server=${server}&category=${category}`
  );
  if (!res.ok) return null;
  const json = (await res.json()) as { success: boolean; data: RawAnixoSources };
  const src = json.data?.sources?.[0];
  if (!json.success || !src?.m3u8) return null;

  return {
    id: `${animeId}-ep-${ep}`,
    type: category,
    link: { file: src.m3u8, type: src.type === "mp4" ? "mp4" : "m3u8" },
    tracks: (json.data.tracks ?? []).map((t, i) => ({
      file: t.file,
      label: t.label ?? "English",
      kind: t.kind ?? "captions",
      default: t.default ?? i === 0,
    })),
    intro: json.data.intro ?? undefined,
    outro: json.data.outro ?? undefined,
    server,
    referer: MEGAPLAY_REFERER,
  };
}
