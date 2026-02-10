interface TimeRange {
  start: number;
  end: number;
}

export default function getChapterStyles(
  intro?: TimeRange,
  outro?: TimeRange
): string {
  let styles = "";

  if (intro && (intro.start !== 0 || intro.end !== 0)) {
    styles += `
      .art-chapter-intro {
        background: rgba(255, 215, 0, 0.9) !important;
        border-left: 2px solid #ffd700;
        border-right: 2px solid #ffd700;
      }

      .art-chapter-intro::before {
        display: none;
      }
    `;
  }

  if (outro && (outro.start !== 0 || outro.end !== 0)) {
    styles += `
      .art-chapter-outro {
        background: rgba(255, 215, 0, 0.9) !important;
        border-left: 2px solid #ffd700;
        border-right: 2px solid #ffd700;
      }

      .art-chapter-outro::before {
        display: none;
      }
    `;
  }

  return styles;
}
