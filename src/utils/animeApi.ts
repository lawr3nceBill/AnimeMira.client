// ============================================
// Shirayuki Anime API adapter layer (hianime provider)
// ============================================
// Calls the Shirayuki API (`/api/v2/hianime/*`) and maps its responses back
// into the existing client domain types in `@/app/types`, so components and
// types stay unchanged. All endpoint/shape differences are isolated here.
//
// hianime specifics:
//  - item `id` is a slug (e.g. "one-piece"); episodes are addressed by the
//    episode slug "<animeId>/ep-<n>" for the servers/sources endpoints
//  - anime detail is flat with nested `stats` + `info` objects
//  - home sections: spotlight/trending/topAiring/mostPopular/latestEpisodes/
//    quickLists{newReleases,completed}/top10{day,week,month}/genres
//  - servers expose hd-1 (vibeplayer) and hd-2 (Cloudflare-worker, CORS-open)
// ============================================

import { apiFetch } from "@/utils/api";
import type {
  Anime,
  SearchAnime,
  TrendingAnime,
  SpotlightAnime,
  TopAnime,
  RecommendedAnime,
  Episode,
  Episodes,
  AnimeDetails,
  ServersData,
  ServerInfo,
  StreamData,
  HomeData,
  PageInfo,
  ScheduleAnime,
  Genre,
} from "@/app/types";

// ── Raw hianime shapes (loose; only the fields we consume) ────────────────

interface RawEpisodesCount {
  sub?: number | null;
  dub?: number | null;
}

interface RawItem {
  id: string;
  title: string;
  jname?: string | null;
  ename?: string | null;
  description?: string | null;
  poster: string;
  type?: string | null;
  quality?: string | null;
  duration?: string | number | null;
  episode?: number | null;
  rank?: number;
  episodes?: RawEpisodesCount | null;
}

interface RawPagination {
  currentPage?: number;
  totalPages?: number;
  hasNextPage?: boolean;
}

interface RawList {
  pagination?: RawPagination;
  results?: RawItem[];
}

interface RawTop10 {
  day?: RawItem[];
  week?: RawItem[];
  month?: RawItem[];
}

interface RawGenre {
  name: string;
  slug?: string;
}

interface RawHome {
  spotlight?: RawItem[];
  trending?: RawItem[];
  topAiring?: RawItem[];
  mostPopular?: RawItem[];
  latestEpisodes?: RawItem[];
  quickLists?: { newReleases?: RawItem[]; completed?: RawItem[] };
  top10?: RawTop10;
  genres?: RawGenre[];
}

interface RawAnimeInfo {
  overview?: string | null;
  japanese?: string | null;
  aired?: string | null;
  premiered?: string | null;
  duration?: string | null;
  status?: string | null;
  "mal score"?: string | null;
  genres?: RawGenre[] | null;
  studios?: string | null;
  producers?: string[] | string | null;
}

interface RawSeason {
  id: string;
  title: string;
  jname?: string | null;
  ename?: string | null;
  poster: string;
  isCurrent?: boolean;
}

interface RawAnimeDetail {
  id: string;
  title: string;
  jname?: string | null;
  ename?: string | null;
  description?: string | null;
  poster: string;
  cover?: string | null;
  stats?: { pg?: string | null; type?: string | null; year?: number | null; sub?: number | null; dub?: number | null };
  info?: RawAnimeInfo;
  recommended?: RawItem[];
  seasons?: RawSeason[];
}

interface RawServer {
  name: string;
  nameId: string;
  embed?: string;
  tab?: string;
}

interface RawServers {
  episode?: number;
  servers?: { sub?: RawServer[]; dub?: RawServer[]; hsub?: RawServer[] };
}

interface RawScheduleItem {
  id: string;
  title: string;
  episodeNumber?: number | null;
  time?: string | null;
}

interface RawSchedule {
  results?: RawScheduleItem[];
}

interface ShirayukiResponse<T> {
  success: boolean;
  data: T;
}

// ── Core fetch (unwraps `{ success, data }`) ──────────────────────────────

async function get<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch<ShirayukiResponse<T>>(path, init);
  return res.data;
}

// ── Shared mappers ────────────────────────────────────────────────────────

const toEpisodes = (e?: RawEpisodesCount | null): Episodes => ({
  sub: e?.sub ?? 0,
  dub: e?.dub ?? 0,
  eps: e?.sub ?? e?.dub ?? 0,
});

const altTitle = (r: { jname?: string | null; ename?: string | null }): string =>
  r.jname ?? r.ename ?? "";

const mapAnime = (r: RawItem): Anime => ({
  title: r.title,
  alternativeTitle: altTitle(r),
  id: r.id,
  poster: r.poster,
  type: r.type ?? "",
  episodes: toEpisodes(r.episodes),
});

const mapSearchAnime = (r: RawItem): SearchAnime => ({
  ...mapAnime(r),
  // hianime's list `duration` field carries the year, not a runtime — omit it
  // to avoid showing a year where a duration is expected.
  duration: "",
});

const mapTrending = (r: RawItem, i: number): TrendingAnime => ({
  title: r.title,
  alternativeTitle: altTitle(r),
  id: r.id,
  poster: r.poster,
  rank: r.rank ?? i + 1,
  episodes: r.episodes ? toEpisodes(r.episodes) : undefined,
});

const mapSpotlight = (r: RawItem, i: number): SpotlightAnime => ({
  title: r.title,
  alternativeTitle: altTitle(r),
  id: r.id,
  poster: r.poster,
  rank: r.rank ?? i + 1,
  type: r.type ?? "",
  quality: r.quality ?? "",
  duration: "",
  aired: "",
  synopsis: r.description ?? "",
  episodes: toEpisodes(r.episodes),
});

const mapTop = (r: RawItem, i: number): TopAnime => ({
  id: r.id,
  rank: r.rank ?? i + 1,
  title: r.title,
  poster: r.poster,
  episodes: r.episodes ? { sub: r.episodes.sub ?? 0, dub: r.episodes.dub ?? 0 } : undefined,
});

const mapRecommended = (r: RawItem): RecommendedAnime => ({
  ...mapAnime(r),
  duration: "",
  is18Plus: false,
});

const toPageInfo = (p?: RawPagination): PageInfo => ({
  currentPage: p?.currentPage ?? 1,
  totalPages: p?.totalPages ?? 1,
  hasNextPage: p?.hasNextPage ?? false,
});

const toList = (data: RawList): { pageInfo: PageInfo; response: SearchAnime[] } => ({
  pageInfo: toPageInfo(data.pagination),
  response: (data.results ?? []).map(mapSearchAnime),
});

const mapGenre = (g: RawGenre): Genre => ({ id: g.slug ?? g.name.toLowerCase(), name: g.name });

// ── Public API ────────────────────────────────────────────────────────────

const ISR = { next: { revalidate: 3600 } } as RequestInit;

export async function getHome(): Promise<HomeData> {
  const data = await get<RawHome>("/home", ISR);
  const arr = (v: unknown): RawItem[] => (Array.isArray(v) ? (v as RawItem[]) : []);
  const spotlight = arr(data.spotlight);
  const trending = arr(data.trending);
  const topAiring = arr(data.topAiring);
  const mostPopular = arr(data.mostPopular);
  const latestEpisodes = arr(data.latestEpisodes);
  const newReleases = arr(data.quickLists?.newReleases);
  const completed = arr(data.quickLists?.completed);
  const t10 = data.top10 ?? {};
  return {
    spotlight: spotlight.map(mapSpotlight),
    trending: trending.map(mapTrending),
    topAiring: topAiring.map(mapAnime),
    mostPopular: mostPopular.map(mapAnime),
    latestEpisode: latestEpisodes.map(mapSearchAnime),
    newAdded: newReleases.map(mapSearchAnime),
    latestCompleted: completed.map(mapSearchAnime),
    topTen: {
      today: arr(t10.day).map(mapTop),
      week: arr(t10.week).map(mapTop),
      month: arr(t10.month).map(mapTop),
    },
    genres: (data.genres ?? []).map(mapGenre),
  };
}

// "Oct 20, 1999 to ?" -> { from: "Oct 20, 1999", to: null }
const parseAired = (s?: string | null): { from: string; to: string | null } => {
  if (!s) return { from: "", to: null };
  const [from, to] = s.split(" to ");
  return { from: (from ?? "").trim(), to: to && to.trim() !== "?" ? to.trim() : null };
};

export async function getAnime(id: string): Promise<AnimeDetails> {
  const a = await get<RawAnimeDetail>(`/anime/${id}`, ISR);
  const info = a.info ?? {};
  const recommended = a.recommended ?? [];
  const subCount = a.stats?.sub ?? 0;
  const dubCount = a.stats?.dub ?? 0;
  const producers = Array.isArray(info.producers)
    ? info.producers
    : info.producers
    ? [info.producers]
    : [];

  return {
    title: a.title,
    alternativeTitle: a.jname ?? a.ename ?? "",
    japanese: info.japanese ?? a.jname ?? "",
    id: a.id,
    poster: a.poster,
    rating: a.stats?.pg ?? "",
    type: a.stats?.type ?? "",
    episodes: { sub: subCount, dub: dubCount, eps: subCount || dubCount },
    synopsis: (a.description ?? info.overview ?? "").replace(/<[^>]+>/g, ""),
    synonyms: "",
    aired: parseAired(info.aired),
    premiered: info.premiered ?? "",
    duration: info.duration ? `${info.duration}m` : "",
    status: info.status ?? "",
    MAL_score: (info["mal score"] ?? "").replace(/\.$/, ""),
    genres: (info.genres ?? []).map((g) => g.name),
    studios: info.studios ?? "",
    producers,
    moreSeasons: (a.seasons ?? []).map((s) => ({
      title: s.title,
      alternativeTitle: s.jname ?? s.ename ?? "",
      id: s.id,
      poster: s.poster,
      isActive: Boolean(s.isCurrent),
    })),
    related: [],
    mostPopular: recommended.map(mapAnime),
    recommended: recommended.map(mapRecommended),
  };
}

export async function getEpisodes(id: string): Promise<Episode[]> {
  const data = await get<{ episodes?: { number: number; title?: string | null; episodeId: string }[] }>(
    `/anime/${id}/episodes`
  );
  return (data.episodes ?? []).map((e) => ({
    title: e.title ?? "",
    alternativeTitle: "",
    id: e.episodeId,
    isFiller: false,
    episodeNumber: e.number,
  }));
}

// hianime addresses an episode by the slug "<animeId>/ep-<n>".
const episodeRef = (animeId: string, ep: number) => `${animeId}/ep-${ep}`;

export async function getServers(animeId: string, ep: number): Promise<ServersData> {
  const data = await get<RawServers>(
    `/episode/servers?animeEpisodeId=${encodeURIComponent(episodeRef(animeId, ep))}`
  );
  const map = (a: RawServer[] = [], type: "sub" | "dub" | "hsub"): ServerInfo[] =>
    a.map((s, i) => ({ index: i, type, id: i, name: s.nameId }));
  return {
    episode: data.episode ?? ep,
    sub: map(data.servers?.sub, "sub"),
    dub: map(data.servers?.dub, "dub"),
    hsub: map(data.servers?.hsub, "hsub"),
  };
}

export async function getSources(
  animeId: string,
  ep: number,
  server: string,
  category: "sub" | "dub" | "hsub"
): Promise<StreamData | null> {
  // Every server is played by embedding the host's own player in an <iframe>.
  // We pull the embed URL straight from /episode/servers (no m3u8 extraction,
  // no proxy). Exact server match — no substitution/fallback.
  const data = await get<RawServers>(
    `/episode/servers?animeEpisodeId=${encodeURIComponent(episodeRef(animeId, ep))}`
  );
  const list = data.servers?.[category] ?? [];
  const match = list.find((s) => s.nameId?.toLowerCase() === server.toLowerCase());
  if (!match?.embed) return null;
  return {
    id: `${animeId}-ep-${ep}`,
    type: category,
    link: { file: match.embed, type: "iframe" },
    tracks: [],
    server,
  };
}

export async function search(keyword: string, page = 1) {
  const data = await get<RawList>(`/search?q=${encodeURIComponent(keyword)}&page=${page}`);
  return toList(data);
}

export async function getCategory(category: string, page = 1) {
  const data = await get<RawList>(`/category/${encodeURIComponent(category)}?page=${page}`);
  return toList(data);
}

export async function getGenre(genre: string, page = 1) {
  const data = await get<RawList>(`/genre/${encodeURIComponent(genre)}?page=${page}`);
  return toList(data);
}

export async function getAZList(letter: string, page = 1) {
  const data = await get<RawList>(`/azlist/${encodeURIComponent(letter)}?page=${page}`);
  return toList(data);
}

export async function getSchedule(date: Date): Promise<ScheduleAnime[]> {
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
  const data = await get<RawSchedule>(`/schedule?date=${iso}&timezone=UTC`, { cache: "no-store" });
  return (data.results ?? []).map((r) => ({
    id: r.id,
    time: r.time ?? "",
    title: r.title,
    episode: r.episodeNumber ?? 0,
  }));
}
