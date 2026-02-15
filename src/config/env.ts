export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://animemira.com",
  proxyUrl: process.env.NEXT_PUBLIC_PROXY_URL || "",
  m3u8ProxyUrls: (process.env.NEXT_PUBLIC_M3U8_PROXY_URL || "").split(",").filter(Boolean),
  megaplayUrl: process.env.NEXT_PUBLIC_MEGAPLAY_URL || "",
  megacloudReferer: process.env.NEXT_PUBLIC_MEGACLOUD_REFERER || "",
} as const;
