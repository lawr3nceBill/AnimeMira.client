export const GENRE_LIST = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Sports",
  "Supernatural",
  "Thriller",
  "Isekai",
  "Mecha",
] as const;

// Streaming servers shown in the watch UI, in display order.
// megaplay/megaplay-mal come from the anixo provider and return a real m3u8
// (+ subtitles + intro/outro skip times) played by the custom hls.js Player —
// megaplay is the default. The rest are hianime servers played as iframe
// embeds of the host's own player; the hianime /episode/servers endpoint
// returns which of those are available per episode and the UI only enables
// those (anixo availability is optimistic — a failed load shows "no source").
export const SERVERS = [
  { value: "megaplay", label: "MegaPlay" },
  { value: "megaplay-mal", label: "MegaPlay-2" },
  { value: "hd-1", label: "HD-1" },
  { value: "hd-2", label: "HD-2" },
  { value: "streamhg", label: "StreamHG" },
  { value: "earnvids", label: "Earnvids" },
  { value: "doodstream", label: "Doodstream" },
] as const;

export const CATEGORY_MAP: Record<string, { title: string; apiQuery: string }> = {
  "top-airing": { title: "Top Airing", apiQuery: "top-airing" },
  "most-popular": { title: "Most Popular", apiQuery: "most-popular" },
  "most-favorite": { title: "Most Favorite", apiQuery: "most-favorite" },
  "latest-completed": { title: "Latest Completed", apiQuery: "completed" },
  "latest-episode": { title: "Latest Episode", apiQuery: "recently-updated" },
  "new-anime": { title: "New Anime", apiQuery: "recently-added" },
  "top-upcoming": { title: "Top Upcoming", apiQuery: "top-upcoming" },
  "subbed-anime": { title: "Subbed Anime", apiQuery: "subbed-anime" },
  "dubbed-anime": { title: "Dubbed Anime", apiQuery: "dubbed-anime" },
  movie: { title: "Movies", apiQuery: "movie" },
  tv: { title: "TV Series", apiQuery: "tv" },
  ova: { title: "OVA", apiQuery: "ova" },
  ona: { title: "ONA", apiQuery: "ona" },
  special: { title: "Specials", apiQuery: "special" },
};
