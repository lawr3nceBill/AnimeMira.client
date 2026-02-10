import type Artplayer from "artplayer";

export interface VttThumbnailOptions {
  vtt: string;
}

interface VttCue {
  start: number;
  end: number;
  url: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export default function artplayerPluginVttThumbnail(options: VttThumbnailOptions) {
  return (art: Artplayer) => {
    const { vtt } = options;

    if (!vtt) {
      return {
        name: "artplayerPluginVttThumbnail",
      };
    }

    const cues: VttCue[] = [];
    let $thumbnail: HTMLDivElement | null = null;

    // Parse VTT file
    const parseVtt = async () => {
      try {
        const response = await fetch(vtt);
        const text = await response.text();
        const lines = text.split("\n");

        let i = 0;
        while (i < lines.length) {
          const line = lines[i].trim();

          // Look for timestamp line
          if (line.includes("-->")) {
            const [startStr, endStr] = line.split("-->").map((s) => s.trim());
            const start = parseTimestamp(startStr);
            const end = parseTimestamp(endStr);

            i++;
            const urlLine = lines[i]?.trim() || "";

            // Parse URL and coordinates
            const urlMatch = urlLine.match(/^(.+?)#xywh=(\d+),(\d+),(\d+),(\d+)$/);
            if (urlMatch) {
              cues.push({
                start,
                end,
                url: urlMatch[1],
                x: parseInt(urlMatch[2]),
                y: parseInt(urlMatch[3]),
                w: parseInt(urlMatch[4]),
                h: parseInt(urlMatch[5]),
              });
            } else if (urlLine) {
              cues.push({
                start,
                end,
                url: urlLine,
              });
            }
          }
          i++;
        }
      } catch (error) {
        console.error("Failed to parse VTT:", error);
      }
    };

    const parseTimestamp = (timestamp: string): number => {
      const parts = timestamp.split(":");
      if (parts.length === 3) {
        const [hours, minutes, seconds] = parts;
        return (
          parseInt(hours) * 3600 +
          parseInt(minutes) * 60 +
          parseFloat(seconds)
        );
      } else if (parts.length === 2) {
        const [minutes, seconds] = parts;
        return parseInt(minutes) * 60 + parseFloat(seconds);
      }
      return parseFloat(timestamp);
    };

    const findCue = (time: number): VttCue | null => {
      return cues.find((cue) => time >= cue.start && time <= cue.end) || null;
    };

    const showThumbnail = (time: number, event: MouseEvent) => {
      const cue = findCue(time);
      if (!cue) return;

      if (!$thumbnail) {
        $thumbnail = document.createElement("div");
        $thumbnail.className = "art-video-thumbnail";
        $thumbnail.style.cssText = `
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          background: #000;
          border: 2px solid #fff;
          border-radius: 4px;
          overflow: hidden;
          pointer-events: none;
          z-index: 100;
          margin-bottom: 10px;
        `;
        art.query(".art-control-progress")?.appendChild($thumbnail);
      }

      if (cue.x !== undefined && cue.y !== undefined && cue.w && cue.h) {
        // Sprite sheet
        $thumbnail.style.width = `${cue.w}px`;
        $thumbnail.style.height = `${cue.h}px`;
        $thumbnail.style.backgroundImage = `url(${cue.url})`;
        $thumbnail.style.backgroundPosition = `-${cue.x}px -${cue.y}px`;
        $thumbnail.style.backgroundSize = "auto";
      } else {
        // Single image
        $thumbnail.style.backgroundImage = `url(${cue.url})`;
        $thumbnail.style.backgroundSize = "cover";
        $thumbnail.style.width = "160px";
        $thumbnail.style.height = "90px";
      }

      // Position thumbnail
      const progressRect = art.query(".art-control-progress")?.getBoundingClientRect();
      if (progressRect) {
        const percent = (event.clientX - progressRect.left) / progressRect.width;
        $thumbnail.style.left = `${percent * 100}%`;
      }

      $thumbnail.style.display = "block";
    };

    const hideThumbnail = () => {
      if ($thumbnail) {
        $thumbnail.style.display = "none";
      }
    };

    // Initialize
    parseVtt();

    // Add event listeners
    art.on("ready", () => {
      const $progress = art.query(".art-control-progress");
      if ($progress) {
        $progress.addEventListener("mousemove", (event: Event) => {
          const mouseEvent = event as MouseEvent;
          const rect = $progress.getBoundingClientRect();
          const percent = (mouseEvent.clientX - rect.left) / rect.width;
          const time = percent * art.duration;
          showThumbnail(time, mouseEvent);
        });

        $progress.addEventListener("mouseleave", hideThumbnail);
      }
    });

    return {
      name: "artplayerPluginVttThumbnail",
      destroy: () => {
        if ($thumbnail) {
          $thumbnail.remove();
          $thumbnail = null;
        }
      },
    };
  };
}
