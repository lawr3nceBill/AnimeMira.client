// ============================================
// Streaming Types
// ============================================

/** Stream link info */
export interface StreamLink {
  file: string;
  type: string;
}

/** Subtitle/thumbnail track */
export interface StreamTrack {
  file: string;
  label: string;
  kind: string;
  default?: boolean;
}

/** Time range for intro/outro */
export interface TimeRange {
  start: number;
  end: number;
}

/** Server types available */
export type StreamServer = "hd-1" | "hd-2" | "hd-3" | "megaplay" | "vidwish";

/** Stream category (sub, dub, or hard-sub) */
export type StreamType = "sub" | "dub" | "hsub";

/** Individual stream data from API */
export interface StreamData {
  id: string;
  type: string;
  link: StreamLink;
  tracks: StreamTrack[];
  intro?: TimeRange;
  outro?: TimeRange;
  thumbnail?: string;
  server: string;
  referer?: string;
}

// ============================================
// Server Types
// ============================================

/** Individual server info */
export interface ServerInfo {
  index: number;
  type: "sub" | "dub" | "hsub";
  id: number;
  name: string;
}

/** Available servers for an episode */
export interface ServersData {
  episode: number;
  sub: ServerInfo[];
  dub: ServerInfo[];
  hsub: ServerInfo[];
}

// Legacy types for backwards compatibility
export interface StreamSource {
  url: string;
  quality: string;
  isM3U8?: boolean;
}
