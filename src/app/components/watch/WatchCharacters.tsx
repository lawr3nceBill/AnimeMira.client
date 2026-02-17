"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch } from "@/utils/api";
import type { Character, CharactersApiResponse } from "@/app/types";

interface WatchCharactersProps {
  animeId: string;
}

export default function WatchCharacters({ animeId }: WatchCharactersProps) {
  const [characters, setCharacters] = useState<Character[]>([]);

  useEffect(() => {
    apiFetch<CharactersApiResponse>(`/characters/${animeId}`)
      .then((data) => {
        if (data.status && data.data?.response) {
          setCharacters(data.data.response);
        }
      })
      .catch(() => {});
  }, [animeId]);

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
              <Link href={`/character/${char.id}`}>
                <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10">
                  <Image
                    src={char.imageUrl}
                    alt={char.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              </Link>
              <div className="min-w-0">
                <Link
                  href={`/character/${char.id}`}
                  className="text-sm text-white hover:text-[#ffbade] transition-colors truncate block"
                >
                  {char.name}
                </Link>
                <span className="text-xs text-[#888888]">{char.role}</span>
              </div>
            </div>

            {/* Voice Actor */}
            {char.voiceActors?.[0] && (
              <div className="flex items-center gap-3 min-w-0 text-right">
                <div className="min-w-0">
                  <Link
                    href={`/actors/${char.voiceActors[0].id}`}
                    className="text-sm text-white hover:text-[#ffbade] transition-colors truncate block"
                  >
                    {char.voiceActors[0].name}
                  </Link>
                  {char.voiceActors[0].cast && (
                    <span className="text-xs text-[#888888]">
                      {char.voiceActors[0].cast}
                    </span>
                  )}
                </div>
                <Link href={`/actors/${char.voiceActors[0].id}`}>
                  <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10">
                    <Image
                      src={char.voiceActors[0].imageUrl}
                      alt={char.voiceActors[0].name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
