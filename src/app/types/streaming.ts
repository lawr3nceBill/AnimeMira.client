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

/** Stream type (sub or dub) */
export type StreamType = "sub" | "dub";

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
  type: "sub" | "dub";
  id: number;
  name: string;
}

/** Available servers for an episode */
export interface ServersData {
  episode: number;
  sub: ServerInfo[];
  dub: ServerInfo[];
}

// Legacy types for backwards compatibility
export interface StreamSource {
  url: string;
  quality: string;
  isM3U8?: boolean;
}
