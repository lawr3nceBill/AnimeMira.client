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
      .chapter-band-intro {
        background: rgba(255, 215, 0, 0.6);
        border-radius: 2px;
      }
    `;
  }

  if (outro && (outro.start !== 0 || outro.end !== 0)) {
    styles += `
      .chapter-band-outro {
        background: rgba(255, 215, 0, 0.6);
        border-radius: 2px;
      }
    `;
  }

  return styles;
}
