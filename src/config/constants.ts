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

// hianime streaming providers, in the order hianime lists them. The
// /episode/servers endpoint returns which are available per episode; the watch
// UI only enables those. hd-1/hd-2/streamhg return real m3u8 (hd-2 is the
// default — Cloudflare-worker, open CORS, most reliable). earnvids/doodstream
// are file-host iframe embeds the hls.js player can't play (they resolve to an
// iframe, not an m3u8), so selecting them shows "no source".
export const SERVERS = [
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
