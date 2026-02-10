import type Artplayer from "artplayer";

type SkipRange = [number, number];

export default function autoSkip(skipRanges: SkipRange[]) {
  return (art: Artplayer) => {
    let hasSkipped: { [key: string]: boolean } = {};

    const checkAndSkip = () => {
      const currentTime = art.currentTime;

      skipRanges.forEach(([start, end], index) => {
        const rangeKey = `${start}-${end}`;

        // If we're in a skip range and haven't skipped it yet
        if (currentTime >= start && currentTime < end && !hasSkipped[rangeKey]) {
          art.currentTime = end;
          hasSkipped[rangeKey] = true;

          // Show notification
          art.notice.show = `Skipped to ${Math.floor(end)}s`;
        }

        // Reset skip flag when we're past the range
        if (currentTime > end + 5) {
          hasSkipped[rangeKey] = false;
        }
      });
    };

    art.on("video:timeupdate", checkAndSkip);

    return {
      name: "autoSkip",
      destroy: () => {
        art.off("video:timeupdate", checkAndSkip);
      },
    };
  };
}
