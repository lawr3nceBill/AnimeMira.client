import type Artplayer from "artplayer";

export interface Chapter {
  start: number;
  end: number;
  title: string;
}

export interface ChapterPluginOptions {
  chapters: Chapter[];
}

export default function artplayerPluginChapter(options: ChapterPluginOptions) {
  return (art: Artplayer) => {
    const { chapters } = options;

    if (!chapters || chapters.length === 0) {
      return {
        name: "artplayerPluginChapter",
      };
    }

    // Add simple text labels on hover
    art.on("ready", () => {
      const $progress = art.query(".art-control-progress");
      if (!$progress) return;

      chapters.forEach((chapter) => {
        const startPercent = (chapter.start / art.duration) * 100;
        const endPercent = (chapter.end / art.duration) * 100;
        const widthPercent = endPercent - startPercent;

        const $label = document.createElement("div");
        $label.className = `chapter-label chapter-${chapter.title}`;
        $label.textContent = chapter.title.toUpperCase();
        $label.style.cssText = `
          position: absolute;
          left: ${startPercent}%;
          width: ${widthPercent}%;
          top: -20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(13, 13, 15, 0.9);
          color: #ffbade;
          padding: 2px 0;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.2s;
          z-index: 10;
        `;

        $progress.appendChild($label);
      });

      // Show labels on hover
      $progress.addEventListener("mouseenter", () => {
        const labels = $progress.querySelectorAll(".chapter-label");
        labels.forEach((label: Element) => {
          (label as HTMLElement).style.opacity = "1";
        });
      });

      $progress.addEventListener("mouseleave", () => {
        const labels = $progress.querySelectorAll(".chapter-label");
        labels.forEach((label: Element) => {
          (label as HTMLElement).style.opacity = "0";
        });
      });
    });

    return {
      name: "artplayerPluginChapter",
    };
  };
}
