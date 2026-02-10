"use client";

import Hls from "hls.js";
import { useEffect, useRef } from "react";
import Artplayer from "artplayer";
import artplayerPluginChapter from "./artPlayerPluginChapter";
import artplayerPluginVttThumbnail from "./artPlayerPluginVttThumbnail";
import {
  backward10Icon,
  backwardIcon,
  captionIcon,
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

// Disable Artplayer logs and context menu
if (typeof window !== 'undefined') {
  Artplayer.LOG_VERSION = false;
  Artplayer.CONTEXTMENU = false;
}

const KEY_CODES = {
  M: "m",
  I: "i",
  F: "f",
  V: "v",
  SPACE: " ",
  ARROW_UP: "arrowup",
  ARROW_DOWN: "arrowdown",
  ARROW_RIGHT: "arrowright",
  ARROW_LEFT: "arrowleft",
};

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
}

export default function Player({
  streamUrl,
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
}: PlayerProps) {
  const artRef = useRef<HTMLDivElement>(null);
  const artInstanceRef = useRef<Artplayer | null>(null);
  const leftAtRef = useRef(0);
  const hlsInstanceRef = useRef<Hls | null>(null);
  const stallTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const keydownHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const isInitializingRef = useRef(false);
  const videoListenersRef = useRef<{
    stalled?: () => void;
    waiting?: () => void;
    playing?: () => void;
    timeupdate?: () => void;
  }>({});

  const proxy = process.env.NEXT_PUBLIC_PROXY_URL;
  const m3u8proxy = process.env.NEXT_PUBLIC_M3U8_PROXY_URL?.split(",") || [proxy];

  const currentEpisodeIndex = episodes?.findIndex(
    (episode) => episode.id.includes(`ep=${episodeId}`)
  );

  useEffect(() => {
    const applyChapterStyles = () => {
      const existingStyles = document.querySelectorAll(
        "style[data-chapter-styles]"
      );
      existingStyles.forEach((style) => style.remove());

      const styleElement = document.createElement("style");
      styleElement.setAttribute("data-chapter-styles", "true");
      const styles = getChapterStyles(intro, outro);
      styleElement.textContent = styles;
      document.head.appendChild(styleElement);

      return () => {
        styleElement.remove();
      };
    };

    if (streamUrl || intro || outro) {
      const cleanup = applyChapterStyles();
      return cleanup;
    }
  }, [streamUrl, intro, outro]);

  // Cleanup helper for HLS instance
  const cleanupHLSInstance = (hlsInstance: Hls | null) => {
    if (!hlsInstance) return;
    try {
      hlsInstance.detachMedia();
      hlsInstance.destroy();
    } catch (e) {
      console.error('Error destroying HLS:', e);
    }
  };

  // Cleanup helper for video event listeners
  const cleanupVideoListeners = (video: HTMLVideoElement | null) => {
    if (!video) return;

    const listeners = videoListenersRef.current;
    if (listeners.stalled) {
      video.removeEventListener('stalled', listeners.stalled);
    }
    if (listeners.waiting) {
      video.removeEventListener('waiting', listeners.waiting);
    }
    if (listeners.playing) {
      video.removeEventListener('playing', listeners.playing);
    }
    if (listeners.timeupdate) {
      video.removeEventListener('timeupdate', listeners.timeupdate);
    }

    videoListenersRef.current = {};
  };

  // Register video event listeners with proper references
  const registerVideoListeners = (video: HTMLVideoElement, hls: Hls, art: Artplayer) => {
    // Clean up any existing listeners first
    cleanupVideoListeners(video);

    // Stalled event handler
    videoListenersRef.current.stalled = () => {
      console.log('Video stalled, attempting to recover...');
      if (stallTimeoutRef.current) {
        clearTimeout(stallTimeoutRef.current);
      }
      stallTimeoutRef.current = setTimeout(() => {
        if (hlsInstanceRef.current) {
          hlsInstanceRef.current.startLoad();
        }
      }, 1000);
    };

    // Waiting event handler
    videoListenersRef.current.waiting = () => {
      console.log('Video waiting for data...');
    };

    // Playing event handler
    videoListenersRef.current.playing = () => {
      if (stallTimeoutRef.current) {
        clearTimeout(stallTimeoutRef.current);
        stallTimeoutRef.current = null;
      }
    };

    // Timeupdate event handler (single instance, no duplicates)
    videoListenersRef.current.timeupdate = () => {
      const currentTime = Math.round(video.currentTime);
      const duration = Math.round(video.duration);
      if (duration > 0 && currentTime >= duration) {
        art.pause();
        if (currentEpisodeIndex < episodes?.length - 1 && autoNext && playNext) {
          const nextEpisode = episodes[currentEpisodeIndex + 1];
          const nextEpId = nextEpisode.id.match(/ep=(\d+)/)?.[1];
          if (nextEpId) {
            playNext(nextEpId);
          }
        }
      }
    };

    // Register all listeners
    video.addEventListener('stalled', videoListenersRef.current.stalled);
    video.addEventListener('waiting', videoListenersRef.current.waiting);
    video.addEventListener('playing', videoListenersRef.current.playing);
    video.addEventListener('timeupdate', videoListenersRef.current.timeupdate);
  };

  const playM3u8 = (video: HTMLVideoElement, url: string, art: Artplayer) => {
    if (Hls.isSupported()) {
      // Clean up old HLS instance if it exists
      cleanupHLSInstance(hlsInstanceRef.current);

      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });

      hls.loadSource(url);
      hls.attachMedia(video);

      // Store HLS instance in ref for proper cleanup
      hlsInstanceRef.current = hls;
      art.hls = hls;

      // Add success event listeners for debugging
      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        console.log('✓ HLS Manifest parsed successfully:', {
          levels: data.levels.length,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          quality: data.levels.map((l: any) => `${l.height}p`),
        });
      });

      hls.on(Hls.Events.LEVEL_LOADED, (_event, data) => {
        console.log('✓ HLS Level loaded:', {
          level: data.level,
          details: data.details.live ? 'Live' : 'VOD',
        });
      });

      hls.on(Hls.Events.FRAG_LOADED, () => {
        // Fragment loaded successfully (only log once)
        if (!hls.media?.hasAttribute('data-first-frag')) {
          console.log('✓ First HLS fragment loaded successfully');
          hls.media?.setAttribute('data-first-frag', 'true');
        }
      });

      // Handle HLS errors to prevent stuck state
      hls.on(Hls.Events.ERROR, (_event, data) => {
        console.log('HLS Error event:', {
          fatal: data.fatal,
          type: data.type,
          details: data.details,
          reason: data.reason,
          error: data.error,
          response: data.response,
          url: data.url,
          fullData: data,
        });

        if (data.fatal) {
          console.error('Fatal HLS error detected:', {
            type: data.type,
            details: data.details,
            url: data.url || url,
          });

          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log('Network error, trying to recover...');
              console.log('Attempting to reload stream from:', url);
              // Try to recover by restarting the load
              setTimeout(() => {
                if (hlsInstanceRef.current) {
                  try {
                    hls.startLoad();
                  } catch (e) {
                    console.error('Failed to restart load:', e);
                  }
                }
              }, 1000);
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log('Media error, trying to recover...');
              try {
                hls.recoverMediaError();
              } catch (e) {
                console.error('Failed to recover from media error:', e);
              }
              break;
            default:
              console.error('Unrecoverable HLS error, details:', data.details);
              // Don't destroy immediately, give it a chance
              break;
          }
        }
      });

      // Register all video event listeners with proper cleanup
      registerVideoListeners(video, hls, art);

    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;

      // Register event listeners for native HLS playback too
      registerVideoListeners(video, {} as Hls, art);
    } else {
      console.log("Unsupported playback format: m3u8");
    }
  };

  const createChapters = () => {
    const chapters = [];

    if (intro?.start !== 0 || intro?.end !== 0) {
      chapters.push({ start: intro.start, end: intro.end, title: "intro" });
    }
    if (outro?.start !== 0 || outro?.end !== 0) {
      chapters.push({ start: outro.start, end: outro.end, title: "outro" });
    }

    return chapters;
  };

  const handleKeydown = (event: KeyboardEvent, art: Artplayer) => {
    const tagName = (event.target as HTMLElement)?.tagName?.toLowerCase();

    if (tagName === "input" || tagName === "textarea") return;

    switch (event.key.toLowerCase()) {
      case KEY_CODES.M:
        art.muted = !art.muted;
        break;
      case KEY_CODES.I:
        art.pip = !art.pip;
        break;
      case KEY_CODES.F:
        event.preventDefault();
        event.stopPropagation();
        art.fullscreen = !art.fullscreen;
        break;
      case KEY_CODES.V:
        event.preventDefault();
        event.stopPropagation();
        art.subtitle.show = !art.subtitle.show;
        break;
      case KEY_CODES.SPACE:
        event.preventDefault();
        event.stopPropagation();
        if (art.playing) { art.pause(); } else { art.play(); }
        break;
      case KEY_CODES.ARROW_UP:
        event.preventDefault();
        event.stopPropagation();
        art.volume = Math.min(art.volume + 0.1, 1);
        break;
      case KEY_CODES.ARROW_DOWN:
        event.preventDefault();
        event.stopPropagation();
        art.volume = Math.max(art.volume - 0.1, 0);
        break;
      case KEY_CODES.ARROW_RIGHT:
        event.preventDefault();
        event.stopPropagation();
        art.currentTime = Math.min(art.currentTime + 10, art.duration);
        break;
      case KEY_CODES.ARROW_LEFT:
        event.preventDefault();
        event.stopPropagation();
        art.currentTime = Math.max(art.currentTime - 10, 0);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (!streamUrl || !artRef.current) return;

    // Prevent concurrent initializations
    if (isInitializingRef.current) {
      console.log('Player initialization already in progress, skipping...');
      return;
    }
    isInitializingRef.current = true;

    // Clean up any existing player instance first
    if (artInstanceRef.current) {
      const oldVideo = artInstanceRef.current.video;
      if (oldVideo) {
        cleanupVideoListeners(oldVideo);
      }
      cleanupHLSInstance(hlsInstanceRef.current);
      hlsInstanceRef.current = null;
      artInstanceRef.current.destroy(false);
      artInstanceRef.current = null;
    }

    const headers = JSON.stringify({
      referer: referer || process.env.NEXT_PUBLIC_MEGACLOUD_REFERER || "",
    });

    const selectedProxy = m3u8proxy[Math.floor(Math.random() * m3u8proxy.length)] || proxy || '';
    // Fix: Add /cors endpoint to proxy URL
    const proxyBase = selectedProxy.endsWith('/') ? selectedProxy.slice(0, -1) : selectedProxy;
    const proxyUrl = `${proxyBase}/cors?url=${encodeURIComponent(
      streamUrl
    )}&headers=${encodeURIComponent(headers)}`;

    // Debug logging
    console.log('=== Player Initialization ===');
    console.log('Stream URL:', streamUrl);
    console.log('Selected Proxy:', selectedProxy);
    console.log('Proxy URL:', proxyUrl);
    console.log('Headers:', headers);
    console.log('Episode ID:', episodeId);
    console.log('============================');

    const isMobile = Artplayer.utils.isMobile;

    const art = new Artplayer({
      url: proxyUrl,
      container: artRef.current,
      type: "m3u8",
      autoplay: autoPlay,
      volume: 1,
      setting: true,
      playbackRate: true,
      pip: !isMobile, // Disable PIP on mobile
      hotkey: false,
      fullscreen: true,
      mutex: true,
      playsInline: true,
      lock: true,
      airplay: true,
      autoOrientation: true,
      fastForward: true,
      aspectRatio: true,
      download: false,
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
        // Only enable upload subtitle on desktop
        ...(!isMobile ? [artplayerPluginUploadSubtitle()] : []),
        artplayerPluginChapter({ chapters: createChapters() }),
      ],
      subtitle: {
        style: {
          color: "#fff",
          "font-weight": "400",
          left: "50%",
          transform: "translateX(-50%)",
          "margin-bottom": "2rem",
        },
        escape: false,
      },
      layers: [
        {
          name: WEBSITE_NAME,
          html: logo,
          tooltip: WEBSITE_NAME,
          style: {
            opacity: 1,
            position: "absolute",
            top: "5px",
            right: "5px",
            transition: "opacity 0.5s ease-out",
          },
        },
        {
          html: "",
          style: {
            position: "absolute",
            left: "50%",
            top: 0,
            width: "20%",
            height: "100%",
            transform: "translateX(-50%)",
          },
          disable: !Artplayer.utils.isMobile,
          click: () => art.toggle(),
        },
        {
          name: "rewind",
          html: "",
          style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: "40%",
            height: "100%",
          },
          disable: !Artplayer.utils.isMobile,
          click: () => {
            art.controls.show = !art.controls.show;
          },
        },
        {
          name: "forward",
          html: "",
          style: {
            position: "absolute",
            right: 0,
            top: 0,
            width: "40%",
            height: "100%",
          },
          disable: !Artplayer.utils.isMobile,
          click: () => {
            art.controls.show = !art.controls.show;
          },
        },
        {
          name: "backwardIcon",
          html: backwardIcon,
          style: {
            position: "absolute",
            left: "25%",
            top: "50%",
            transform: "translate(50%,-50%)",
            opacity: 0,
            transition: "opacity 0.5s ease-in-out",
          },
          disable: !Artplayer.utils.isMobile,
        },
        {
          name: "forwardIcon",
          html: forwardIcon,
          style: {
            position: "absolute",
            right: "25%",
            top: "50%",
            transform: "translate(50%, -50%)",
            opacity: 0,
            transition: "opacity 0.5s ease-in-out",
          },
          disable: !Artplayer.utils.isMobile,
        },
      ],
      controls: [
        {
          html: backward10Icon,
          position: "right",
          tooltip: "Backward 10s",
          click: () => {
            art.currentTime = Math.max(art.currentTime - 10, 0);
          },
        },
        {
          html: forward10Icon,
          position: "right",
          tooltip: "Forward 10s",
          click: () => {
            art.currentTime = Math.min(art.currentTime + 10, art.duration);
          },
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
      customType: { m3u8: playM3u8 },
    });

    artInstanceRef.current = art;

    art.on("resize", () => {
      art.subtitle.style({
        fontSize:
          (art.width > 500 ? art.width * 0.02 : art.width * 0.03) + "px",
      });
    });

    art.on("ready", () => {
      const continueWatchingList = JSON.parse(
        localStorage.getItem("continueWatching") || "[]"
      );
      const currentEntry = continueWatchingList.find(
        (item: { episodeId: string; leftAt?: number }) => item.episodeId === episodeId
      );
      if (currentEntry?.leftAt) art.currentTime = currentEntry.leftAt;

      // Mark episode as watched immediately
      if (animeInfo?.id && episodeNum) {
        const watchedEpisodes: Record<string, number[]> = JSON.parse(
          localStorage.getItem("watchedEpisodes") || "{}"
        );
        const animeKey = animeInfo.id;
        const epNum = parseInt(episodeNum);
        if (!watchedEpisodes[animeKey]) {
          watchedEpisodes[animeKey] = [];
        }
        if (!watchedEpisodes[animeKey].includes(epNum)) {
          watchedEpisodes[animeKey].push(epNum);
          localStorage.setItem("watchedEpisodes", JSON.stringify(watchedEpisodes));
        }
      }

      art.on("video:timeupdate", () => {
        leftAtRef.current = Math.floor(art.currentTime);
      });

      setTimeout(() => {
        const layer = art.layers[WEBSITE_NAME];
        if (layer) {
          layer.style.opacity = "0";
        }
      }, 2000);

      const defaultSubtitle = subtitles?.find(
        (sub) => sub.label.toLowerCase() === "english"
      );
      if (defaultSubtitle) {
        art.subtitle.switch(defaultSubtitle.file, {
          name: defaultSubtitle.label,
          default: true,
        });
      }

      // Add manual skip button layer
      art.layers.add({
        name: "skip-button",
        html: `<button class="skip-intro-button" style="
          display: none;
          position: absolute;
          bottom: 80px;
          right: 20px;
          background: rgba(255, 186, 222, 0.9);
          color: #0d0d0f;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          z-index: 100;
          transition: all 0.2s ease;
        ">Skip Intro</button>`,
        click: function () {
          const currentTime = art.currentTime;
          // Skip intro
          if (intro?.start != null && intro?.end != null && currentTime >= intro.start && currentTime < intro.end) {
            art.currentTime = intro.end;
          }
          // Skip outro
          else if (outro?.start != null && outro?.end != null && currentTime >= outro.start && currentTime < outro.end) {
            art.currentTime = outro.end;
          }
        },
      });

      // Update skip button visibility based on current time
      art.on("video:timeupdate", () => {
        const currentTime = art.currentTime;
        const skipLayer = art.layers["skip-button"];
        const button = skipLayer?.querySelector(".skip-intro-button") as HTMLElement;

        if (button) {
          // Check if in intro
          if (intro?.start != null && intro?.end != null && currentTime >= intro.start && currentTime < intro.end) {
            button.style.display = "block";
            button.textContent = "Skip Intro";
          }
          // Check if in outro
          else if (outro?.start != null && outro?.end != null && currentTime >= outro.start && currentTime < outro.end) {
            button.style.display = "block";
            button.textContent = "Skip Outro";
          }
          // Hide button
          else {
            button.style.display = "none";
          }
        }
      });

      // Store keydown handler in ref for proper cleanup
      keydownHandlerRef.current = (event: KeyboardEvent) =>
        handleKeydown(event, art);
      document.addEventListener("keydown", keydownHandlerRef.current);

      art.subtitle.style({
        fontSize:
          (art.width > 500 ? art.width * 0.02 : art.width * 0.03) + "px",
      });

      if (thumbnail) {
        const thumbnailProxyBase = proxy?.endsWith('/') ? proxy.slice(0, -1) : proxy;
        art.plugins.add(
          artplayerPluginVttThumbnail({
            vtt: `${thumbnailProxyBase}/cors?url=${encodeURIComponent(thumbnail)}`,
          })
        );
      }

      const $rewind = art.layers["rewind"] as HTMLDivElement;
      const $forward = art.layers["forward"] as HTMLDivElement;

      if (Artplayer.utils.isMobile) {
        art.proxy($rewind, "dblclick", () => {
          art.currentTime = Math.max(0, art.currentTime - 10);
          const backIcon = art.layers["backwardIcon"];
          if (backIcon) {
            backIcon.style.opacity = "1";
            setTimeout(() => {
              backIcon.style.opacity = "0";
            }, 300);
          }
        });
      }

      if (Artplayer.utils.isMobile) {
        art.proxy($forward, "dblclick", () => {
          art.currentTime = Math.max(0, art.currentTime + 10);
          const fwdIcon = art.layers["forwardIcon"];
          if (fwdIcon) {
            fwdIcon.style.opacity = "1";
            setTimeout(() => {
              fwdIcon.style.opacity = "0";
            }, 300);
          }
        });
      }

      // Fix settings panel height - override Artplayer's inline style
      const settingPanel = art.query('.art-setting-panel');
      if (settingPanel) {
        const observer = new MutationObserver(() => {
          if (settingPanel.style.height && settingPanel.style.height !== 'auto') {
            settingPanel.style.height = 'auto';
          }
        });
        observer.observe(settingPanel, { attributes: true, attributeFilter: ['style'] });
      }

      // Add Playback Speed setting
      art.setting.add({
        name: "playback-speed",
        html: "Speed",
        tooltip: "1x",
        icon: settingsIcon,
        selector: [
          { html: "0.25x", value: 0.25 },
          { html: "0.5x", value: 0.5 },
          { html: "0.75x", value: 0.75 },
          { html: "Normal", value: 1, default: true },
          { html: "1.25x", value: 1.25 },
          { html: "1.5x", value: 1.5 },
          { html: "1.75x", value: 1.75 },
          { html: "2x", value: 2 },
        ],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSelect: (item: any) => {
          art.playbackRate = item.value;
          return item.html;
        },
      });

      // Add Aspect Ratio setting
      art.setting.add({
        name: "aspect-ratio",
        html: "Aspect Ratio",
        tooltip: "Default",
        icon: settingsIcon,
        selector: [
          { html: "Default", value: "default", default: true },
          { html: "4:3", value: "4:3" },
          { html: "16:9", value: "16:9" },
          { html: "21:9", value: "21:9" },
        ],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSelect: (item: any) => {
          art.aspectRatio = item.value === "default" ? "" : item.value;
          return item.html;
        },
      });

      // Add Flip setting
      art.setting.add({
        name: "flip",
        html: "Flip",
        tooltip: "Normal",
        icon: settingsIcon,
        selector: [
          { html: "Normal", value: "normal", default: true },
          { html: "Horizontal", value: "horizontal" },
          { html: "Vertical", value: "vertical" },
        ],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSelect: (item: any) => {
          if (item.value === "horizontal") {
            art.flip = "horizontal";
          } else if (item.value === "vertical") {
            art.flip = "vertical";
          } else {
            art.flip = "normal";
          }
          return item.html;
        },
      });

      if (subtitles?.length > 0) {
        const defaultEnglishSub =
          subtitles.find(
            (sub) => sub.label.toLowerCase() === "english" && sub.default
          ) || subtitles.find((sub) => sub.label.toLowerCase() === "english");

        /* eslint-disable @typescript-eslint/no-explicit-any */
        art.setting.add({
          name: "captions",
          icon: captionIcon,
          html: "Subtitle",
          tooltip: defaultEnglishSub?.label || "default",
          position: "right",
          selector: [
            {
              html: "Display",
              switch: true,
              onSwitch: (item: any) => {
                item.tooltip = item.switch ? "Hide" : "Show";
                art.subtitle.show = !item.switch;
                return !item.switch;
              },
            },
            ...subtitles.map((sub) => ({
              default:
                sub.label.toLowerCase() === "english" &&
                sub === defaultEnglishSub,
              html: sub.label,
              url: sub.file,
            })),
          ],
          onSelect: (item: any) => {
            art.subtitle.switch(item.url, { name: item.html });
            return item.html;
          },
        } as any);
        /* eslint-enable @typescript-eslint/no-explicit-any */
      }
    });

    return () => {
      // Reset initialization flag
      isInitializingRef.current = false;

      // Clear stall timeout
      if (stallTimeoutRef.current) {
        clearTimeout(stallTimeoutRef.current);
        stallTimeoutRef.current = null;
      }

      // Clean up video element before destroying player
      const video = art?.video;
      if (video) {
        // Clean up video event listeners
        cleanupVideoListeners(video);

        // Reset video element state
        try {
          video.pause();
          video.src = '';
          video.load();
        } catch (e) {
          console.error('Error resetting video:', e);
        }
      }

      // Cleanup HLS instance
      cleanupHLSInstance(hlsInstanceRef.current);
      hlsInstanceRef.current = null;

      // Cleanup Artplayer
      if (art && art.destroy) {
        try {
          art.destroy(false);
        } catch (e) {
          console.error('Error destroying Artplayer:', e);
        }
      }

      // Remove keydown event listener
      if (keydownHandlerRef.current) {
        document.removeEventListener("keydown", keydownHandlerRef.current);
        keydownHandlerRef.current = null;
      }

      // Clear instance ref
      artInstanceRef.current = null;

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
        leftAt: leftAtRef.current,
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

      // Track watched episodes per anime
      const watchedEpisodes: Record<string, number[]> = JSON.parse(
        localStorage.getItem("watchedEpisodes") || "{}"
      );
      const animeKey = animeInfo?.id || "";
      if (animeKey) {
        const epNum = parseInt(episodeNum);
        if (!watchedEpisodes[animeKey]) {
          watchedEpisodes[animeKey] = [];
        }
        if (!watchedEpisodes[animeKey].includes(epNum)) {
          watchedEpisodes[animeKey].push(epNum);
        }
        localStorage.setItem("watchedEpisodes", JSON.stringify(watchedEpisodes));
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    streamUrl,
    subtitles,
    intro,
    outro,
    episodeId,
    autoSkipIntro,
    autoPlay,
    thumbnail,
    animeInfo,
    episodeNum,
    referer,
    autoNext,
    currentEpisodeIndex,
    episodes,
    playNext,
    proxy,
    m3u8proxy,
  ]);

  return <div ref={artRef} className="w-full h-full artplayer-video-player"></div>;
}
