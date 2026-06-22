"use client";

import Hls from "hls.js";
import { useEffect, useMemo, useRef } from "react";
import Artplayer from "artplayer";
import artplayerPluginChapter from "./artPlayerPluginChapter";
import artplayerPluginVttThumbnail from "./artPlayerPluginVttThumbnail";
import { env } from "@/config/env";
import {
  backward10Icon,
  backwardIcon,
  forward10Icon,
  forwardIcon,
  fullScreenOffIcon,
  fullScreenOnIcon,
  loadingIcon,
  logo,
  muteIcon,
  pauseIcon,
  pipIcon,
  playIcon,
  playIconLg,
  settingsIcon,
  volumeIcon,
} from "./PlayerIcons";
import "./Player.css";
import WEBSITE_NAME from "@/config/website";
import getChapterStyles from "./getChapterStyle";
import artplayerPluginHlsControl from "artplayer-plugin-hls-control";
import artplayerPluginUploadSubtitle from "./artplayerPluginUploadSubtitle";
import { handleKeydown } from "./useKeyboardShortcuts";
import { restorePlaybackPosition, markEpisodeWatched, saveContinueWatching } from "./useWatchHistory";
import { cleanupHLSInstance, cleanupVideoListeners, createPlayM3u8 } from "./useHlsPlayer";
import { addPlayerSettings, addSubtitleSettings } from "./playerSettings";
import autoSkipPlugin from "./autoSkip";

// Disable Artplayer logs and context menu
if (typeof window !== "undefined") {
  Artplayer.LOG_VERSION = false;
  Artplayer.CONTEXTMENU = false;
}

interface Track {
  file: string;
  label: string;
  kind: string;
  default?: boolean;
}

interface TimeRange {
  start: number;
  end: number;
}

interface AnimeInfo {
  id: string;
  data_id?: string;
  poster: string;
  title: string;
  japanese_title?: string;
  adultContent?: boolean;
}

interface Episode {
  id: string;
  episodeNumber: number;
}

interface PlayerProps {
  streamUrl: string;
  streamType?: string;
  subtitles?: Track[];
  thumbnail?: string;
  intro?: TimeRange;
  outro?: TimeRange;
  autoSkipIntro?: boolean;
  autoPlay?: boolean;
  autoNext?: boolean;
  episodeId: string;
  episodes?: Episode[];
  playNext?: (episodeId: string) => void;
  animeInfo?: AnimeInfo;
  episodeNum: string;
  referer?: string;
  onError?: () => void;
}

export default function Player({
  streamUrl,
  streamType = "hls",
  subtitles = [],
  thumbnail,
  intro = { start: 0, end: 0 },
  outro = { start: 0, end: 0 },
  autoSkipIntro = true,
  autoPlay = true,
  autoNext = true,
  episodeId,
  episodes = [],
  playNext,
  animeInfo,
  episodeNum,
  referer,
  onError,
}: PlayerProps) {
  const artRef = useRef<HTMLDivElement>(null);
  const artInstanceRef = useRef<Artplayer | null>(null);
  const leftAtRef = useRef(0);
  const hlsInstanceRef = useRef<Hls | null>(null);
  const stallTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const keydownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const isInitializingRef = useRef(false);
  const lastSavedTimeRef = useRef(0);
  const videoListenersRef = useRef<{
    stalled?: () => void;
    waiting?: () => void;
    playing?: () => void;
    timeupdate?: () => void;
  }>({});

  const proxy = env.proxyUrl;
  const m3u8proxy = useMemo(
    () => env.m3u8ProxyUrls.length > 0 ? env.m3u8ProxyUrls : [proxy],
    [proxy]
  );

  const currentEpisodeIndex = episodes?.findIndex(
    (ep) => ep.episodeNumber === parseInt(episodeId)
  );

  // Save progress on tab close or visibility change
  useEffect(() => {
    const saveProgress = () => {
      if (leftAtRef.current > 0) {
        saveContinueWatching(animeInfo, episodeId, episodeNum, leftAtRef.current);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") saveProgress();
    };

    window.addEventListener("beforeunload", saveProgress);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", saveProgress);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [animeInfo, episodeId, episodeNum]);

  // Apply chapter styles
  useEffect(() => {
    if (!streamUrl && !intro && !outro) return;

    const existingStyles = document.querySelectorAll("style[data-chapter-styles]");
    existingStyles.forEach((style) => style.remove());

    const styleElement = document.createElement("style");
    styleElement.setAttribute("data-chapter-styles", "true");
    styleElement.textContent = getChapterStyles(intro, outro);
    document.head.appendChild(styleElement);

    return () => { styleElement.remove(); };
  }, [streamUrl, intro, outro]);

  // Main player setup
  useEffect(() => {
    if (!streamUrl || !artRef.current) return;
    if (isInitializingRef.current) return;
    isInitializingRef.current = true;

    // Clean up existing instance
    if (artInstanceRef.current) {
      const oldVideo = artInstanceRef.current.video;
      if (oldVideo) cleanupVideoListeners(oldVideo, videoListenersRef);
      cleanupHLSInstance(hlsInstanceRef.current);
      hlsInstanceRef.current = null;
      artInstanceRef.current.destroy(false);
      artInstanceRef.current = null;
    }

    const headers = JSON.stringify({
      referer: referer || env.megacloudReferer,
    });

    const selectedProxy = m3u8proxy[Math.floor(Math.random() * m3u8proxy.length)] || proxy || "";
    const proxyBase = selectedProxy.endsWith("/") ? selectedProxy.slice(0, -1) : selectedProxy;

    // Route streams + subtitles through the generic CORS proxy, which rewrites
    // playlist URIs and forwards the Referer the CDN requires. Both hianime
    // servers work through it: hd-1 (vibeplayer, needs the referer) and hd-2
    // (Cloudflare-worker, open CORS + absolute URLs).
    const cors = (u: string) =>
      `${proxyBase}/cors?url=${encodeURIComponent(u)}&headers=${encodeURIComponent(headers)}`;

    const proxyUrl = cors(streamUrl);

    // Subtitles too — several CDNs hotlink-protect the .vtt files (403 when
    // fetched directly by the browser).
    const proxiedSubtitles = subtitles.map((s) => ({ ...s, file: cors(s.file) }));

    const isMobile = Artplayer.utils.isMobile;
    const hlsRefs = { hlsInstanceRef, stallTimeoutRef, videoListenersRef };
    const hlsOptions = { currentEpisodeIndex, episodes, autoNext, playNext, onFatalError: onError };

    const chapters = [];
    if (intro && (intro.start !== 0 || intro.end !== 0)) {
      chapters.push({ start: intro.start, end: intro.end, title: "intro" });
    }
    if (outro && (outro.start !== 0 || outro.end !== 0)) {
      chapters.push({ start: outro.start, end: outro.end, title: "outro" });
    }

    // Build skip ranges for auto-skip plugin
    const skipRanges: [number, number][] = [];
    if (autoSkipIntro) {
      if (intro && (intro.start !== 0 || intro.end !== 0)) {
        skipRanges.push([intro.start, intro.end]);
      }
      if (outro && (outro.start !== 0 || outro.end !== 0)) {
        skipRanges.push([outro.start, outro.end]);
      }
    }

    // Read saved time BEFORE creating player so we can suppress autoplay
    const savedTime = restorePlaybackPosition(animeInfo?.data_id, episodeId);

    const art = new Artplayer({
      url: proxyUrl,
      container: artRef.current,
      type: streamType === "mp4" ? "mp4" : "m3u8",
      autoplay: savedTime ? false : autoPlay,
      volume: 1,
      setting: true,
      playbackRate: true,
      pip: !isMobile,
      hotkey: false,
      fullscreen: true,
      mutex: true,
      playsInline: true,
      lock: true,
      airplay: true,
      autoOrientation: true,
      fastForward: true,
      aspectRatio: true,
      moreVideoAttr: {
        crossOrigin: "anonymous",
        preload: "metadata",
        playsInline: true,
      },
      plugins: [
        artplayerPluginHlsControl({
          quality: {
            setting: true,
            getName: (level: { height: number }) => level.height + "P",
            title: "Quality",
            auto: "Auto",
          },
        }),
        ...(!isMobile ? [artplayerPluginUploadSubtitle()] : []),
        artplayerPluginChapter({ chapters }),
        ...(skipRanges.length > 0 ? [autoSkipPlugin(skipRanges)] : []),
      ],
      subtitle: {
        style: {
          color: "#fff",
          fontWeight: "400",
          left: "50%",
          transform: "translateX(-50%)",
          marginBottom: "2rem",
        },
        escape: false,
      },
      layers: [
        {
          name: WEBSITE_NAME,
          html: logo,
          tooltip: WEBSITE_NAME,
          style: { opacity: "1", position: "absolute", top: "20px", left: "18px", transition: "opacity 0.5s ease-out" },
        },
        {
          html: "",
          style: { position: "absolute", left: "50%", top: "0", width: "20%", height: "100%", transform: "translateX(-50%)" },
          disable: !isMobile,
          click: () => art.toggle(),
        },
        {
          name: "rewind",
          html: "",
          style: { position: "absolute", left: "0", top: "0", width: "40%", height: "100%" },
          disable: !isMobile,
          click: () => { art.controls.show = !art.controls.show; },
        },
        {
          name: "forward",
          html: "",
          style: { position: "absolute", right: "0", top: "0", width: "40%", height: "100%" },
          disable: !isMobile,
          click: () => { art.controls.show = !art.controls.show; },
        },
        {
          name: "backwardIcon",
          html: backwardIcon,
          style: { position: "absolute", left: "25%", top: "50%", transform: "translate(50%,-50%)", opacity: "0", transition: "opacity 0.5s ease-in-out" },
          disable: !isMobile,
        },
        {
          name: "forwardIcon",
          html: forwardIcon,
          style: { position: "absolute", right: "25%", top: "50%", transform: "translate(50%, -50%)", opacity: "0", transition: "opacity 0.5s ease-in-out" },
          disable: !isMobile,
        },
      ],
      controls: [
        {
          html: backward10Icon,
          position: "right",
          tooltip: "Backward 10s",
          click: () => { art.currentTime = Math.max(art.currentTime - 10, 0); },
        },
        {
          html: forward10Icon,
          position: "right",
          tooltip: "Forward 10s",
          click: () => { art.currentTime = Math.min(art.currentTime + 10, art.duration); },
        },
      ],
      icons: {
        play: playIcon,
        pause: pauseIcon,
        setting: settingsIcon,
        volume: volumeIcon,
        pip: pipIcon,
        volumeClose: muteIcon,
        state: playIconLg,
        loading: loadingIcon,
        fullscreenOn: fullScreenOnIcon,
        fullscreenOff: fullScreenOffIcon,
      },
      customType: streamType === "mp4" ? {} : { m3u8: createPlayM3u8(hlsRefs, hlsOptions) },
    });

    artInstanceRef.current = art;

    art.on("resize", () => {
      art.subtitle.style({
        fontSize: (art.width > 500 ? art.width * 0.02 : art.width * 0.03) + "px",
      });
    });

    art.on("ready", () => {
      // Restore playback position: seek BEFORE playing to avoid flash of 0:00
      let hasRestored = !savedTime;

      if (savedTime) {
        if (art.duration > 0 && savedTime < art.duration) {
          art.currentTime = savedTime;
          leftAtRef.current = savedTime;
          lastSavedTimeRef.current = savedTime;
          hasRestored = true;
        }
        // Start playback after seeking (autoplay was suppressed)
        art.play();
      }

      // Mark episode as watched
      markEpisodeWatched(animeInfo?.id, episodeNum);

      art.on("video:timeupdate", () => {
        // Fallback: keep retrying if ready-event seek didn't work (duration wasn't available)
        if (!hasRestored) {
          if (art.duration > 0 && savedTime < art.duration) {
            art.currentTime = savedTime;
            leftAtRef.current = savedTime;
            lastSavedTimeRef.current = savedTime;
            hasRestored = true;
          }
          return;
        }

        leftAtRef.current = Math.floor(art.currentTime);

        // Save progress every 5 seconds of playback
        if (Math.abs(leftAtRef.current - lastSavedTimeRef.current) >= 5) {
          lastSavedTimeRef.current = leftAtRef.current;
          saveContinueWatching(animeInfo, episodeId, episodeNum, leftAtRef.current);
        }
      });

      // Fade out logo
      setTimeout(() => {
        const layer = art.layers[WEBSITE_NAME];
        if (layer) layer.style.opacity = "0";
      }, 2000);

      // Set default subtitle
      const defaultSubtitle = proxiedSubtitles?.find(
        (sub) => sub.label.toLowerCase() === "english"
      );
      if (defaultSubtitle) {
        art.subtitle.switch(defaultSubtitle.file, { name: defaultSubtitle.label });
      }

      // Skip intro/outro button
      art.layers.add({
        name: "skip-button",
        html: `<button class="skip-intro-button" style="
          display: none; position: absolute; bottom: 85px; right: 10px;
          background: transparent; color: #ffbade; border: 2px solid #ffbade;
          padding: 5px 10px; border-radius: 5px; font-size: 1.15rem; font-weight: 500;
          cursor: pointer; z-index: 100; transition: all 0.2s ease;
        ">Skip Intro</button>`,
        click: function () {
          const currentTime = art.currentTime;
          if (intro?.start != null && intro?.end != null && currentTime >= intro.start && currentTime < intro.end) {
            art.currentTime = intro.end;
          } else if (outro?.start != null && outro?.end != null && currentTime >= outro.start && currentTime < outro.end) {
            art.currentTime = outro.end;
          }
        },
      });

      // Update skip button visibility
      art.on("video:timeupdate", () => {
        const currentTime = art.currentTime;
        const skipLayer = art.layers["skip-button"];
        const button = skipLayer?.querySelector(".skip-intro-button") as HTMLElement;
        if (!button) return;

        if (intro?.start != null && intro?.end != null && currentTime >= intro.start && currentTime < intro.end) {
          button.style.display = "block";
          button.textContent = "Skip Intro";
        } else if (outro?.start != null && outro?.end != null && currentTime >= outro.start && currentTime < outro.end) {
          button.style.display = "block";
          button.textContent = "Skip Outro";
        } else {
          button.style.display = "none";
        }
      });

      // Keyboard shortcuts
      keydownHandlerRef.current = (event: KeyboardEvent) => handleKeydown(event, art);
      document.addEventListener("keydown", keydownHandlerRef.current);

      art.subtitle.style({
        fontSize: (art.width > 500 ? art.width * 0.02 : art.width * 0.03) + "px",
      });

      // Thumbnail plugin
      if (thumbnail) {
        const thumbnailProxyBase = proxy?.endsWith("/") ? proxy.slice(0, -1) : proxy;
        art.plugins.add(
          artplayerPluginVttThumbnail({
            vtt: `${thumbnailProxyBase}/cors?url=${encodeURIComponent(thumbnail)}`,
          })
        );
      }

      // Mobile double-tap rewind/forward
      if (isMobile) {
        const $rewind = art.layers["rewind"] as HTMLDivElement;
        const $forward = art.layers["forward"] as HTMLDivElement;

        art.proxy($rewind, "dblclick", () => {
          art.currentTime = Math.max(0, art.currentTime - 10);
          const backIcon = art.layers["backwardIcon"];
          if (backIcon) {
            backIcon.style.opacity = "1";
            setTimeout(() => { backIcon.style.opacity = "0"; }, 300);
          }
        });

        art.proxy($forward, "dblclick", () => {
          art.currentTime = Math.max(0, art.currentTime + 10);
          const fwdIcon = art.layers["forwardIcon"];
          if (fwdIcon) {
            fwdIcon.style.opacity = "1";
            setTimeout(() => { fwdIcon.style.opacity = "0"; }, 300);
          }
        });
      }

      // Fix settings panel height
      const settingPanel = art.query(".art-setting-panel");
      if (settingPanel) {
        const observer = new MutationObserver(() => {
          if (settingPanel.style.height && settingPanel.style.height !== "auto") {
            settingPanel.style.height = "auto";
          }
        });
        observer.observe(settingPanel, { attributes: true, attributeFilter: ["style"] });
      }

      // Add settings menus
      addPlayerSettings(art);
      addSubtitleSettings(art, proxiedSubtitles);
    });

    return () => {
      isInitializingRef.current = false;

      if (stallTimeoutRef.current) {
        clearTimeout(stallTimeoutRef.current);
        stallTimeoutRef.current = null;
      }

      const video = art?.video;
      if (video) {
        cleanupVideoListeners(video, videoListenersRef);
        try { video.pause(); video.src = ""; video.load(); } catch { /* cleanup */ }
      }

      cleanupHLSInstance(hlsInstanceRef.current);
      hlsInstanceRef.current = null;

      if (art && art.destroy) {
        try { art.destroy(false); } catch { /* cleanup */ }
      }

      if (keydownHandlerRef.current) {
        document.removeEventListener("keydown", keydownHandlerRef.current);
        keydownHandlerRef.current = null;
      }

      artInstanceRef.current = null;

      // Save progress on unmount (only if we actually played something)
      if (leftAtRef.current > 0) {
        saveContinueWatching(animeInfo, episodeId, episodeNum, leftAtRef.current);
      }
      markEpisodeWatched(animeInfo?.id, episodeNum);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    streamUrl, subtitles, intro, outro, episodeId, autoSkipIntro, autoPlay,
    thumbnail, animeInfo, episodeNum, referer, autoNext, currentEpisodeIndex,
    episodes, playNext, proxy, m3u8proxy, onError,
  ]);

  return <div ref={artRef} className="w-full h-full artplayer-video-player"></div>;
}
