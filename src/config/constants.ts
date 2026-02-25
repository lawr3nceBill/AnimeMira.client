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

export const SERVERS = [
  // { value: "hd-1", label: "HD-1" },
  { value: "hd-2", label: "HD-2" },
  // { value: "hd-3", label: "HD-3" },
  // { value: "megaplay", label: "Megaplay" },
  // { value: "vidwish", label: "Vidwish" },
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
