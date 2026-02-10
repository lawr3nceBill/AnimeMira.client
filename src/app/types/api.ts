// ============================================
// API Response Types
// ============================================

import type {
  Anime,
  AnimeDetails,
  SpotlightAnime,
  TrendingAnime,
  TopAnime,
  SearchAnime,
  Episode,
  Character,
  CharacterDetail,
  ActorDetail,
  Genre,
} from "./anime";
import type { StreamData, ServersData } from "./streaming";

// ============================================
// Pagination
// ============================================

/** Pagination info for list endpoints */
export interface PageInfo {
  currentPage: number;
  hasNextPage: boolean;
  totalPages: number;
}

// ============================================
// Home Page Types
// ============================================

/** Home page data structure */
export interface HomeData {
  spotlight?: SpotlightAnime[];
  trending?: TrendingAnime[];
  popular?: SpotlightAnime[];
  topAiring?: Anime[];
  mostPopular?: Anime[];
  mostFavorite?: Anime[];
  latestCompleted?: Anime[];
  latestEpisode?: Anime[];
  newAdded?: Anime[];
  topUpcoming?: Anime[];
  topTen?: {
    today?: TopAnime[];
    week?: TopAnime[];
    month?: TopAnime[];
  };
  genres?: Genre[];
}

/** Home page API response */
export interface HomeApiResponse {
  success: boolean;
  data: HomeData;
}

/** Anime sections response (used in page.tsx) */
export interface AnimeResponse {
  topAiring: Anime[];
  mostPopular: Anime[];
  mostFavorite: Anime[];
  latestCompleted: Anime[];
  latestEpisode?: Anime[];
  newAdded?: Anime[];
  trending?: TrendingAnime[];
}

/** Anime details API response */
export interface AnimeApiResponse {
  success: boolean;
  data: AnimeDetails;
}

/** Stream API response */
export interface StreamApiResponse {
  success: boolean;
  data: StreamData | null;
}

// ============================================
// Genre Types
// ============================================

/** Genre page API response */
export interface GenreApiResponse {
  success: boolean;
  data: {
    pageInfo: PageInfo;
    response: SearchAnime[];
  };
}

// ============================================
// Search & Explore Types
// ============================================

/** Search/Explore API response */
export interface SearchApiResponse {
  success: boolean;
  data: {
    pageInfo: PageInfo;
    response: SearchAnime[];
  };
}

// ============================================
// Episodes Types
// ============================================

/** Episodes list API response */
export interface EpisodesApiResponse {
  success: boolean;
  data: Episode[];
}

/** Servers API response */
export interface ServersApiResponse {
  success: boolean;
  data: ServersData;
}

// ============================================
// Characters Types
// ============================================

/** Characters list API response */
export interface CharactersApiResponse {
  status: boolean;
  data: {
    pageInfo: PageInfo;
    response: Character[];
  };
}

/** Character detail API response */
export interface CharacterDetailApiResponse {
  status: boolean;
  data: CharacterDetail;
}

/** Actor detail API response */
export interface ActorDetailApiResponse {
  status: boolean;
  data: ActorDetail;
}

// ============================================
// A-Z List Types
// ============================================

/** A-Z list API response */
export interface AZListApiResponse {
  success: boolean;
  data: {
    pageInfo: PageInfo;
    response: SearchAnime[];
  };
}

// ============================================
// Schedule Types
// ============================================

/** Single anime in schedule */
export interface ScheduleAnime {
  id: string;
  time: string;
  title: string;
  episode: number;
  poster?: string;
}

/** Schedule for a single day */
export interface ScheduleDay {
  date: string;
  animes: ScheduleAnime[];
}

/** Schedule API response */
export interface ScheduleApiResponse {
  success: boolean;
  data: ScheduleDay[];
}

// ============================================
// Type Guards
// ============================================

/** Runtime validation for AnimeApiResponse */
export function isAnimeApiResponse(
  response: unknown
): response is AnimeApiResponse {
  if (!response || typeof response !== "object") return false;
  const res = response as Record<string, unknown>;
  const data = res.data as Record<string, unknown> | undefined;
  const episodes = data?.episodes as Record<string, unknown> | undefined;

  return (
    typeof res.success === "boolean" &&
    !!data &&
    typeof data.title === "string" &&
    typeof data.id === "string" &&
    !!episodes &&
    typeof episodes.sub === "number"
  );
}
