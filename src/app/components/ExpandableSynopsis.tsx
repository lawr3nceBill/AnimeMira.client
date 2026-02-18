"use client";

import { useState } from "react";

interface ExpandableSynopsisProps {
  synopsis: string;
  seoText?: string;
  textClassName?: string;
  seoClassName?: string;
}

export default function ExpandableSynopsis({
  synopsis,
  seoText,
  textClassName = "text-sm text-[#888888] leading-relaxed",
  seoClassName = "text-xs text-[#666666] leading-relaxed mt-2",
}: ExpandableSynopsisProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <p
        className={`${textClassName} ${!expanded ? "line-clamp-3" : ""}`}
      >
        {synopsis}
      </p>
      {!expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="text-[#ffbade] text-xs font-medium mt-1.5 hover:text-[#ffa8ce] transition-colors"
        >
          + More
        </button>
      )}
      {seoText && (
        <p className={seoClassName}>
          {seoText}
        </p>
      )}
      {expanded && (
        <button
          onClick={() => setExpanded(false)}
          className="text-[#ffbade] text-xs font-medium mt-1.5 hover:text-[#ffa8ce] transition-colors"
        >
          - Less
        </button>
      )}
    </div>
  );
}
