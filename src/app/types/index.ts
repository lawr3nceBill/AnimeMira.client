// ============================================
// Barrel File - Re-exports all types
// ============================================
// Best Practice: Domain-based organization with barrel exports
//
// Structure:
//   types/
//     index.ts      <- This file (barrel)
//     anime.ts      <- Anime domain types
//     api.ts        <- API response types
//     streaming.ts  <- Streaming types
// ============================================

// Anime domain types
export type {
  Episodes,
  Aired,
  Anime,
  TrendingAnime,
  SpotlightAnime,
  TopAnime,
  RelatedAnime,
  MostPopularAnime,
  RecommendedAnime,
  Season,
  AnimeDetails,
  Episode,
  SearchAnime,
  Genre,
  VoiceActor,
  Character,
  CharacterAnimeAppearance,
  CharacterDetail,
  ActorRole,
  ActorDetail,
} from "./anime";

export { toAnimeCard } from "./anime";

// API response types
export type {
  PageInfo,
  HomeData,
  HomeApiResponse,
  AnimeResponse,
  AnimeApiResponse,
  StreamApiResponse,
  GenreApiResponse,
  SearchApiResponse,
  AZListApiResponse,
  EpisodesApiResponse,
  ServersApiResponse,
  CharactersApiResponse,
  CharacterDetailApiResponse,
  ActorDetailApiResponse,
  ScheduleAnime,
  ScheduleDay,
  ScheduleApiResponse,
} from "./api";

export { isAnimeApiResponse } from "./api";

// Streaming types
export type {
  StreamLink,
  StreamTrack,
  TimeRange,
  StreamServer,
  StreamType,
  StreamData,
  StreamSource,
  ServerInfo,
  ServersData,
} from "./streaming";

// ============================================
// Component Prop Types
// ============================================

export interface SectionHeaderProps {
  title: string;
  href?: string;
}

export type TabType = "today" | "week" | "month";
