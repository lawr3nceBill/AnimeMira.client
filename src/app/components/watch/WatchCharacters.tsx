"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { getCharacters } from "@/utils/anilistApi";
import type { Character } from "@/app/types";

interface WatchCharactersProps {
  title: string;
}

export default function WatchCharacters({ title }: WatchCharactersProps) {
  const [characters, setCharacters] = useState<Character[]>([]);

  useEffect(() => {
    if (!title) return;
    getCharacters(title)
      .then(setCharacters)
      .catch(() => {});
  }, [title]);

  if (characters.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-white mb-4">
        Characters & Voice Actors
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {characters.slice(0, 12).map((char) => (
          <div
            key={char.id}
            className="flex items-center justify-between bg-[#2b2a3e] rounded-lg p-3"
          >
            {/* Character */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10">
                <Image
                  src={char.imageUrl}
                  alt={char.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="min-w-0">
                <span className="text-sm text-white truncate block">
                  {char.name}
                </span>
                <span className="text-xs text-[#888888]">{char.role}</span>
              </div>
            </div>

            {/* Voice Actor */}
            {char.voiceActors?.[0] && (
              <div className="flex items-center gap-3 min-w-0 text-right">
                <div className="min-w-0">
                  <span className="text-sm text-white truncate block">
                    {char.voiceActors[0].name}
                  </span>
                  {char.voiceActors[0].cast && (
                    <span className="text-xs text-[#888888]">
                      {char.voiceActors[0].cast}
                    </span>
                  )}
                </div>
                <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10">
                  <Image
                    src={char.voiceActors[0].imageUrl}
                    alt={char.voiceActors[0].name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
