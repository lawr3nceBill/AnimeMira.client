// ============================================
// AniList API adapter layer
// ============================================
// Sources data that Shirayuki/HiAnime doesn't provide — characters, voice
// actors, and next-episode airing times — from AniList's public GraphQL API
// (https://graphql.anilist.co, no API key required). Responses are mapped into
// the existing client types (Character / CharacterDetail / ActorDetail).
//
// Bridging: the client identifies anime by HiAnime slug, AniList by its own
// numeric id. We bridge by title search (Media(search:)), which matches across
// romaji/english/synonyms. AniList character/staff ids are then internally
// consistent for the detail lookups.
// ============================================

import type { Character, CharacterDetail, ActorDetail } from "@/app/types";

const ENDPOINT = "https://graphql.anilist.co";

// Simple in-memory cache (AniList rate-limits ~30-90 req/min).
const cache = new Map<string, unknown>();

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`AniList error: ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0]?.message || "AniList GraphQL error");
  }
  return json.data as T;
}

const titleCase = (s?: string | null): string =>
  s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";

// ── Raw AniList shapes (loose) ────────────────────────────────────────────

interface AniName {
  full?: string | null;
  native?: string | null;
}
interface AniImage {
  large?: string | null;
}
interface AniMediaNode {
  id: number;
  title?: { romaji?: string | null; english?: string | null };
  coverImage?: AniImage;
  format?: string | null;
  seasonYear?: number | null;
}
interface AniVoiceActor {
  id: number;
  name?: AniName;
  image?: AniImage;
  languageV2?: string | null;
}
interface AniCharacterEdge {
  role?: string | null;
  node: { id: number; name?: AniName; image?: AniImage };
  voiceActors?: AniVoiceActor[];
}

// ── Public API ────────────────────────────────────────────────────────────

const CHARACTERS_QUERY = `
query ($search: String) {
  Media(search: $search, type: ANIME) {
    id
    characters(perPage: 25, sort: [ROLE, RELEVANCE]) {
      edges {
        role
        node { id name { full } image { large } }
        voiceActors(language: JAPANESE) { id name { full } image { large } languageV2 }
      }
    }
  }
}`;

export async function getCharacters(title: string): Promise<Character[]> {
  if (!title) return [];
  const key = `chars:${title}`;
  if (cache.has(key)) return cache.get(key) as Character[];

  const data = await gql<{ Media: { characters?: { edges?: AniCharacterEdge[] } } | null }>(
    CHARACTERS_QUERY,
    { search: title }
  );
  const edges = data.Media?.characters?.edges ?? [];
  const characters: Character[] = edges
    .filter((e) => e.node)
    .map((e) => ({
      id: String(e.node.id),
      name: e.node.name?.full ?? "",
      imageUrl: e.node.image?.large ?? "",
      role: titleCase(e.role),
      voiceActors: (e.voiceActors ?? []).map((va) => ({
        id: String(va.id),
        name: va.name?.full ?? "",
        imageUrl: va.image?.large ?? "",
        cast: va.languageV2 ?? "Japanese",
      })),
    }));
  cache.set(key, characters);
  return characters;
}

const CHARACTER_QUERY = `
query ($id: Int) {
  Character(id: $id) {
    id
    name { full native }
    image { large }
    description(asHtml: true)
    media(perPage: 12, sort: POPULARITY_DESC) {
      edges {
        characterRole
        node { id title { romaji english } coverImage { large } format }
      }
    }
  }
}`;

interface AniCharacterDetail {
  name?: AniName;
  image?: AniImage;
  description?: string | null;
  media?: { edges?: { characterRole?: string | null; node: AniMediaNode }[] };
}

export async function getCharacterDetail(id: string): Promise<CharacterDetail> {
  const key = `char:${id}`;
  if (cache.has(key)) return cache.get(key) as CharacterDetail;

  const data = await gql<{ Character: AniCharacterDetail }>(CHARACTER_QUERY, { id: Number(id) });
  const c = data.Character;
  const appearances = (c.media?.edges ?? []).map((e) => ({
    title: e.node.title?.english || e.node.title?.romaji || "",
    alternativeTitle: e.node.title?.romaji ?? "",
    id: String(e.node.id),
    poster: e.node.coverImage?.large ?? "",
    role: titleCase(e.characterRole),
    type: e.node.format ?? "",
  }));

  const detail: CharacterDetail = {
    name: c.name?.full ?? "",
    type: appearances[0]?.role ?? "",
    japanese: c.name?.native ?? "",
    imageUrl: c.image?.large ?? "",
    bio: c.description ?? "",
    animeApearances: appearances,
  };
  cache.set(key, detail);
  return detail;
}

const STAFF_QUERY = `
query ($id: Int) {
  Staff(id: $id) {
    id
    name { full native }
    image { large }
    description(asHtml: true)
    languageV2
    characterMedia(perPage: 12, sort: POPULARITY_DESC) {
      edges {
        characters { id name { full } image { large } }
        node { id title { romaji english } coverImage { large } format seasonYear }
      }
    }
  }
}`;

interface AniStaffDetail {
  name?: AniName;
  image?: AniImage;
  description?: string | null;
  languageV2?: string | null;
  characterMedia?: {
    edges?: {
      characters?: { id: number; name?: AniName; image?: AniImage }[];
      node: AniMediaNode;
    }[];
  };
}

export async function getActorDetail(id: string): Promise<ActorDetail> {
  const key = `actor:${id}`;
  if (cache.has(key)) return cache.get(key) as ActorDetail;

  const data = await gql<{ Staff: AniStaffDetail }>(STAFF_QUERY, { id: Number(id) });
  const s = data.Staff;
  const detail: ActorDetail = {
    name: s.name?.full ?? "",
    type: s.languageV2 ?? "Voice Actor",
    japanese: s.name?.native ?? "",
    imageUrl: s.image?.large ?? "",
    bio: s.description ?? "",
    voiceActingRoles: (s.characterMedia?.edges ?? []).map((e) => {
      const ch = e.characters?.[0];
      return {
        anime: {
          title: e.node.title?.english || e.node.title?.romaji || "",
          poster: e.node.coverImage?.large ?? "",
          id: String(e.node.id),
          typeAndYear: [e.node.format, e.node.seasonYear].filter(Boolean).join(" · "),
        },
        character: {
          name: ch?.name?.full ?? "",
          imageUrl: ch?.image?.large ?? "",
          id: String(ch?.id ?? ""),
          role: "",
        },
      };
    }),
  };
  cache.set(key, detail);
  return detail;
}

const NEXT_AIRING_QUERY = `
query ($search: String) {
  Media(search: $search, type: ANIME) {
    id
    nextAiringEpisode { airingAt episode }
  }
}`;

export async function getNextAiring(
  title: string
): Promise<{ time: string | null; episode: number | null }> {
  if (!title) return { time: null, episode: null };
  const key = `next:${title}`;
  if (cache.has(key)) return cache.get(key) as { time: string | null; episode: number | null };

  const data = await gql<{ Media: { nextAiringEpisode: { airingAt: number; episode: number } | null } | null }>(
    NEXT_AIRING_QUERY,
    { search: title }
  );
  const n = data.Media?.nextAiringEpisode;
  const result = n
    ? { time: new Date(n.airingAt * 1000).toISOString(), episode: n.episode }
    : { time: null, episode: null };
  cache.set(key, result);
  return result;
}
