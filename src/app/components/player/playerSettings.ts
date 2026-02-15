import Artplayer from "artplayer";
import { captionIcon, settingsIcon } from "./PlayerIcons";

interface Track {
  file: string;
  label: string;
  kind: string;
  default?: boolean;
}

export function addPlayerSettings(art: Artplayer) {
  // Playback Speed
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

  // Flip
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
}

export function addSubtitleSettings(art: Artplayer, subtitles: Track[]) {
  if (subtitles.length === 0) return;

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
          sub.label.toLowerCase() === "english" && sub === defaultEnglishSub,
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
