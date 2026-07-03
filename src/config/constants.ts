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

// Streaming servers shown in the watch UI, in display order. All are played
// as iframe embeds of the host's own player — no proxy, no custom player.
// vidnest (default) is a public embed service addressed by AniList id
// (bridged from the hianime slug via AniList title search), so its episode
// numbering is correct where hianime's sometimes isn't; sub/dub only, and
// availability is optimistic (a missing episode shows VidNest's own error in
// the frame). The rest are hianime servers; the hianime /episode/servers
// endpoint returns which are available per episode and the UI enables those.
export const SERVERS = [
  { value: "vidnest", label: "VidNest" },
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
