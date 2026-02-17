"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import CharacterModal from "./CharacterModal";
import ActorModal from "./ActorModal";
import { apiFetch } from "@/utils/api";
import type { Character, CharacterDetail, ActorDetail } from "@/app/types";

interface CharacterSectionProps {
  animeId: string;
}

export default function CharacterSection({ animeId }: CharacterSectionProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const [modalType, setModalType] = useState<"character" | "actor" | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [characterDetail, setCharacterDetail] = useState<CharacterDetail | null>(null);
  const [actorDetail, setActorDetail] = useState<ActorDetail | null>(null);

  useEffect(() => {
    apiFetch<{ status?: boolean; success?: boolean; data?: { response: Character[] } }>(
      `/characters/${animeId}`
    )
      .then((data) => {
        if ((data.status || data.success) && data.data?.response) {
          setCharacters(data.data.response);
        }
      })
      .catch((err) => console.error("Failed to fetch characters:", err))
      .finally(() => setLoading(false));
  }, [animeId]);

  const handleCharacterClick = async (characterId: string) => {
    setModalType("character");
    setModalLoading(true);
    setCharacterDetail(null);
    try {
      const data = await apiFetch<{ status?: boolean; success?: boolean; data?: CharacterDetail }>(
        `/character/${characterId}`
      );
      if ((data.status || data.success) && data.data) {
        setCharacterDetail(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch character detail:", err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleActorClick = async (actorId: string) => {
    setModalType("actor");
    setModalLoading(true);
    setActorDetail(null);
    try {
      const data = await apiFetch<{ status?: boolean; success?: boolean; data?: ActorDetail }>(
        `/actor/${actorId}`
      );
      if ((data.status || data.success) && data.data) {
        setActorDetail(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch actor detail:", err);
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setModalType(null);
    setCharacterDetail(null);
    setActorDetail(null);
  };

  if (loading) {
    return (
      <section>
        <h2 className="text-[22px] font-semibold text-[#ffbade] mb-4">
          Characters & Voice Actors
        </h2>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 text-[#ffbade] animate-spin" />
        </div>
      </section>
    );
  }

  if (characters.length === 0) return null;

  const displayed = showAll ? characters : characters.slice(0, 10);

  return (
    <section>
      <h2 className="text-[22px] font-semibold text-[#ffbade] mb-4">
        Characters & Voice Actors
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {displayed.map((character) => (
          <div
            key={character.id}
            className="bg-[#2b2a3e] rounded-lg overflow-hidden flex items-center justify-between border border-white/[0.08]"
          >
            <button
              onClick={() => handleCharacterClick(character.id)}
              className="flex items-center gap-3 p-3 hover:bg-[#403f59] transition-colors flex-1 min-w-0"
            >
              <Image
                src={character.imageUrl}
                alt={character.name}
                width={56}
                height={56}
                className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-white/[0.08]"
                unoptimized
              />
              <div className="text-left min-w-0">
                <p className="text-white text-sm font-medium truncate">
                  {character.name}
                </p>
                <p className="text-[#aaaaaa] text-xs">{character.role}</p>
              </div>
            </button>

            {character.voiceActors.length > 0 && (
              <button
                onClick={() => handleActorClick(character.voiceActors[0].id)}
                className="flex items-center gap-3 p-3 hover:bg-[#403f59] transition-colors min-w-0"
              >
                <div className="text-right min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {character.voiceActors[0].name}
                  </p>
                  <p className="text-[#aaaaaa] text-xs">
                    {character.voiceActors[0].cast || "Japanese"}
                  </p>
                </div>
                <Image
                  src={character.voiceActors[0].imageUrl}
                  alt={character.voiceActors[0].name}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-white/[0.08]"
                  unoptimized
                />
              </button>
            )}
          </div>
        ))}
      </div>

      {characters.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-4 px-4 py-2 text-sm text-[#ffbade] hover:text-white transition-colors"
        >
          {showAll ? "Show Less" : `Show All (${characters.length})`}
        </button>
      )}

      {modalType === "character" && (
        <CharacterModal
          loading={modalLoading}
          detail={characterDetail}
          onClose={closeModal}
        />
      )}

      {modalType === "actor" && (
        <ActorModal
          loading={modalLoading}
          detail={actorDetail}
          onClose={closeModal}
        />
      )}
    </section>
  );
}
