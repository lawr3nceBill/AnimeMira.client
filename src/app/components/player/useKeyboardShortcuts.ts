import Artplayer from "artplayer";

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
} as const;

export function handleKeydown(event: KeyboardEvent, art: Artplayer) {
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
}
