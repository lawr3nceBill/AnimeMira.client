interface AnimeInfo {
  id: string;
  data_id?: string;
  poster: string;
  title: string;
  japanese_title?: string;
  adultContent?: boolean;
}

export function restorePlaybackPosition(dataId: string | undefined, episodeId: string): number {
  if (!dataId) return 0;
  const continueWatchingList = JSON.parse(
    localStorage.getItem("continueWatching") || "[]"
  );
  const currentEntry = continueWatchingList.find(
    (item: { data_id?: string; episodeId: string; leftAt?: number }) =>
      item.data_id === dataId && item.episodeId === episodeId
  );
  return currentEntry?.leftAt || 0;
}

export function markEpisodeWatched(animeId: string | undefined, episodeNum: string) {
  if (!animeId || !episodeNum) return;

  const watchedEpisodes: Record<string, number[]> = JSON.parse(
    localStorage.getItem("watchedEpisodes") || "{}"
  );
  const epNum = parseInt(episodeNum);
  if (!watchedEpisodes[animeId]) {
    watchedEpisodes[animeId] = [];
  }
  if (!watchedEpisodes[animeId].includes(epNum)) {
    watchedEpisodes[animeId].push(epNum);
    localStorage.setItem("watchedEpisodes", JSON.stringify(watchedEpisodes));
  }
}

export function saveContinueWatching(
  animeInfo: AnimeInfo | undefined,
  episodeId: string,
  episodeNum: string,
  leftAt: number
) {
  const continueWatching = JSON.parse(
    localStorage.getItem("continueWatching") || "[]"
  );
  const newEntry = {
    id: animeInfo?.id,
    data_id: animeInfo?.data_id,
    episodeId,
    episodeNum,
    adultContent: animeInfo?.adultContent,
    poster: animeInfo?.poster,
    title: animeInfo?.title,
    japanese_title: animeInfo?.japanese_title,
    leftAt,
  };

  if (!newEntry.data_id) return;

  const existingIndex = continueWatching.findIndex(
    (item: { data_id: string }) => item.data_id === newEntry.data_id
  );
  if (existingIndex !== -1) {
    continueWatching[existingIndex] = newEntry;
  } else {
    continueWatching.push(newEntry);
  }
  localStorage.setItem("continueWatching", JSON.stringify(continueWatching));
}
