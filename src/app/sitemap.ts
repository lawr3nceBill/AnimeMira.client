import { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mira.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/search`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  // Dynamic anime pages - fetch from API if available
  let animePages: MetadataRoute.Sitemap = [];

  try {
    // Fetch trending/popular anime to include in sitemap
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/home`, {
      next: { revalidate: 86400 }, // Revalidate daily
    });

    if (response.ok) {
      const data = await response.json();
      const homeData = data.data;

      // Combine various anime lists for sitemap
      const allAnime = [
        ...(homeData?.latestEpisode || []),
        ...(homeData?.newAdded || []),
        ...(homeData?.trending || []),
        ...(homeData?.topAiring || []),
        ...(homeData?.mostPopular || []),
        ...(homeData?.mostFavorite || []),
      ];

      // Remove duplicates by ID
      const uniqueAnime = Array.from(
        new Map(allAnime.map((anime: { id: string }) => [anime.id, anime])).values()
      );

      animePages = uniqueAnime.map((anime: { id: string }) => ({
        url: `${siteUrl}/anime/${anime.id}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      }));
    }
  } catch (error) {
    console.error("Error fetching anime for sitemap:", error);
  }

  return [...staticPages, ...animePages];
}
