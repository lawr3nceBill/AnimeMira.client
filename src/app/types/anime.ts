// ============================================
// Anime Domain Types
// ============================================

/** Episode count structure */
export interface Episodes {
  sub: number;
  dub: number;
  eps: number;
}

/** Air date range */
export interface Aired {
  from: string;
  to: string | null;
}

/** Basic anime for cards and lists */
export interface Anime {
  title: string;
  alternativeTitle: string;
  id: string;
  poster: string;
  type: string;
  episodes: Episodes;
  is18Plus?: boolean;
}

/** Trending anime with rank */
export interface TrendingAnime {
  title: string;
  alternativeTitle: string;
  id: string;
  poster: string;
  rank: number;
  episodes?: Episodes;
}

/** Spotlight anime with extended metadata */
export interface SpotlightAnime {
  title: string;
  alternativeTitle: string;
  id: string;
  poster: string;
  rank: number;
  type: string;
  quality: string;
  duration: string;
  aired: string;
  synopsis: string;
  episodes: Episodes;
}

/** Top 10 sidebar anime */
export interface TopAnime {
  id: string;
  rank: number;
  title: string;
  poster: string;
  episodes?: {
    sub?: number;
    dub?: number;
  };
}

/** Related anime in detail page */
export type RelatedAnime = Anime;

/** Most popular anime in detail page */
export type MostPopularAnime = Anime;

/** Recommended anime with extra fields */
export interface RecommendedAnime extends Anime {
  duration: string;
  is18Plus: boolean;
}

/** Individual episode in episode list */
export interface Episode {
  title: string;
  alternativeTitle: string;
  id: string;
  isFiller: boolean;
  episodeNumber: number;
}

/** Anime in search/explore results (with type and duration) */
export interface SearchAnime extends Anime {
  duration: string;
}

/** Genre item */
export interface Genre {
  id: string;
  name: string;
}

// ============================================
// Character Types
// ============================================

/** Voice actor info */
export interface VoiceActor {
  name: string;
  id: string;
  imageUrl: string;
  cast: string | null;
}

/** Character info */
export interface Character {
  name: string;
  id: string;
  imageUrl: string;
  role: string;
  voiceActors: VoiceActor[];
}

/** Character anime appearance */
export interface CharacterAnimeAppearance {
  title: string;
  alternativeTitle: string;
  id: string;
  poster: string;
  role: string;
  type: string;
}

/** Detailed character info */
export interface CharacterDetail {
  name: string;
  type: string;
  japanese: string;
  imageUrl: string;
  bio: string;
  animeApearances: CharacterAnimeAppearance[];
}

/** Actor voice acting role */
export interface ActorRole {
  anime: {
    title: string;
    poster: string;
    id: string;
    typeAndYear: string;
  };
  character: {
    name: string;
    imageUrl: string;
    id: string;
    role: string;
  };
}

/** Detailed actor/voice actor info */
export interface ActorDetail {
  name: string;
  type: string;
  japanese: string;
  imageUrl: string;
  bio: string;
  voiceActingRoles: ActorRole[];
}

/** Season info for multi-season anime */
export interface Season {
  title: string;
  alternativeTitle: string;
  id: string;
  poster: string;
  isActive: boolean;
}

/** Full anime details for detail page */
export interface AnimeDetails {
  title: string;
  alternativeTitle: string;
  japanese: string;
  id: string;
  poster: string;
  rating: string;
  type: string;
  episodes: Episodes;
  synopsis: string;
  synonyms: string;
  aired: Aired;
  premiered: string;
  duration: string;
  status: string;
  MAL_score: string;
  genres: string[];
  studios: string;
  producers: string[];
  moreSeasons: Season[];
  related: RelatedAnime[];
  mostPopular: MostPopularAnime[];
  recommended: RecommendedAnime[];
}

// ============================================
// Helper Functions
// ============================================

/** Convert AnimeDetails to basic Anime (for card rendering) */
export function toAnimeCard(details: AnimeDetails): Anime {
  return {
    title: details.title,
    alternativeTitle: details.alternativeTitle,
    id: details.id,
    poster: details.poster,
    type: details.type,
    episodes: details.episodes,
  };
}
