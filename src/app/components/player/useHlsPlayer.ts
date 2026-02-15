import Hls from "hls.js";
import Artplayer from "artplayer";
import { MutableRefObject } from "react";

interface VideoListeners {
  stalled?: () => void;
  waiting?: () => void;
  playing?: () => void;
  timeupdate?: () => void;
}

interface HlsPlayerRefs {
  hlsInstanceRef: MutableRefObject<Hls | null>;
  stallTimeoutRef: MutableRefObject<NodeJS.Timeout | null>;
  videoListenersRef: MutableRefObject<VideoListeners>;
}

export function cleanupHLSInstance(hlsInstance: Hls | null) {
  if (!hlsInstance) return;
  try {
    hlsInstance.detachMedia();
    hlsInstance.destroy();
  } catch {
    // silently handle cleanup errors
  }
}

export function cleanupVideoListeners(
  video: HTMLVideoElement | null,
  videoListenersRef: MutableRefObject<VideoListeners>
) {
  if (!video) return;

  const listeners = videoListenersRef.current;
  if (listeners.stalled) video.removeEventListener("stalled", listeners.stalled);
  if (listeners.waiting) video.removeEventListener("waiting", listeners.waiting);
  if (listeners.playing) video.removeEventListener("playing", listeners.playing);
  if (listeners.timeupdate) video.removeEventListener("timeupdate", listeners.timeupdate);

  videoListenersRef.current = {};
}

interface RegisterListenersOptions {
  currentEpisodeIndex: number;
  episodes: { id: string; episodeNumber: number }[];
  autoNext: boolean;
  playNext?: (episodeId: string) => void;
}

export function registerVideoListeners(
  video: HTMLVideoElement,
  art: Artplayer,
  refs: HlsPlayerRefs,
  options: RegisterListenersOptions
) {
  cleanupVideoListeners(video, refs.videoListenersRef);

  refs.videoListenersRef.current.stalled = () => {
    if (refs.stallTimeoutRef.current) {
      clearTimeout(refs.stallTimeoutRef.current);
    }
    refs.stallTimeoutRef.current = setTimeout(() => {
      if (refs.hlsInstanceRef.current) {
        refs.hlsInstanceRef.current.startLoad();
      }
    }, 1000);
  };

  refs.videoListenersRef.current.waiting = () => {};

  refs.videoListenersRef.current.playing = () => {
    if (refs.stallTimeoutRef.current) {
      clearTimeout(refs.stallTimeoutRef.current);
      refs.stallTimeoutRef.current = null;
    }
  };

  refs.videoListenersRef.current.timeupdate = () => {
    const currentTime = Math.round(video.currentTime);
    const duration = Math.round(video.duration);
    if (duration > 0 && currentTime >= duration) {
      art.pause();
      if (
        options.currentEpisodeIndex < options.episodes?.length - 1 &&
        options.autoNext &&
        options.playNext
      ) {
        const nextEpisode = options.episodes[options.currentEpisodeIndex + 1];
        const nextEpId = nextEpisode.id.match(/ep=(\d+)/)?.[1];
        if (nextEpId) {
          options.playNext(nextEpId);
        }
      }
    }
  };

  video.addEventListener("stalled", refs.videoListenersRef.current.stalled);
  video.addEventListener("waiting", refs.videoListenersRef.current.waiting);
  video.addEventListener("playing", refs.videoListenersRef.current.playing);
  video.addEventListener("timeupdate", refs.videoListenersRef.current.timeupdate);
}

export function createPlayM3u8(refs: HlsPlayerRefs, options: RegisterListenersOptions) {
  return (video: HTMLVideoElement, url: string, art: Artplayer) => {
    if (Hls.isSupported()) {
      cleanupHLSInstance(refs.hlsInstanceRef.current);

      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });

      hls.loadSource(url);
      hls.attachMedia(video);

      refs.hlsInstanceRef.current = hls;
      art.hls = hls;

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setTimeout(() => {
                if (refs.hlsInstanceRef.current) {
                  try { hls.startLoad(); } catch { /* recovery failed */ }
                }
              }, 1000);
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              try { hls.recoverMediaError(); } catch { /* recovery failed */ }
              break;
            default:
              break;
          }
        }
      });

      registerVideoListeners(video, art, refs, options);
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
      registerVideoListeners(video, art, refs, options);
    }
  };
}
