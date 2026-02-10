"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Loader2 } from "lucide-react";
import type {
  Character,
  CharacterDetail,
  ActorDetail,
} from "@/app/types";

interface CharacterSectionProps {
  animeId: string;
}

export default function CharacterSection({ animeId }: CharacterSectionProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  // Modal state
  const [modalType, setModalType] = useState<"character" | "actor" | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [characterDetail, setCharacterDetail] = useState<CharacterDetail | null>(null);
  const [actorDetail, setActorDetail] = useState<ActorDetail | null>(null);

  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/characters/${animeId}`
        );
        if (response.ok) {
          const data = await response.json();
          if ((data.status || data.success) && data.data?.response) {
            setCharacters(data.data.response);
          }
        }
      } catch (err) {
        console.error("Failed to fetch characters:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCharacters();
  }, [animeId]);

  const handleCharacterClick = async (characterId: string) => {
    setModalType("character");
    setModalLoading(true);
    setCharacterDetail(null);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/character/${characterId}`
      );
      if (response.ok) {
        const data = await response.json();
        if ((data.status || data.success) && data.data) {
          setCharacterDetail(data.data);
        }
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
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/actor/${actorId}`
      );
      if (response.ok) {
        const data = await response.json();
        if ((data.status || data.success) && data.data) {
          setActorDetail(data.data);
        }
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
        <h2 className="text-lg font-semibold text-white mb-4">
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
      <h2 className="text-lg font-semibold text-white mb-4">
        Characters & Voice Actors
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {displayed.map((character) => (
          <div
            key={character.id}
            className="bg-[#1a1a1f] rounded-lg overflow-hidden flex items-center justify-between border border-[#2a2a2e]"
          >
            {/* Character side */}
            <button
              onClick={() => handleCharacterClick(character.id)}
              className="flex items-center gap-3 p-3 hover:bg-[#242428] transition-colors flex-1 min-w-0"
            >
              <img
                src={character.imageUrl}
                alt={character.name}
                className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-[#2a2a2e]"
              />
              <div className="text-left min-w-0">
                <p className="text-white text-sm font-medium truncate">
                  {character.name}
                </p>
                <p className="text-[#aaaaaa] text-xs">{character.role}</p>
              </div>
            </button>

            {/* Voice Actor side */}
            {character.voiceActors.length > 0 && (
              <button
                onClick={() => handleActorClick(character.voiceActors[0].id)}
                className="flex items-center gap-3 p-3 hover:bg-[#242428] transition-colors min-w-0"
              >
                <div className="text-right min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {character.voiceActors[0].name}
                  </p>
                  <p className="text-[#aaaaaa] text-xs">
                    {character.voiceActors[0].cast || "Japanese"}
                  </p>
                </div>
                <img
                  src={character.voiceActors[0].imageUrl}
                  alt={character.voiceActors[0].name}
                  className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-[#2a2a2e]"
                />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Show More / Less */}
      {characters.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-4 px-4 py-2 text-sm text-[#ffbade] hover:text-white transition-colors"
        >
          {showAll
            ? "Show Less"
            : `Show All (${characters.length})`}
        </button>
      )}

      {/* Character Detail Modal */}
      {modalType === "character" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="bg-[#1a1a1f] rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-[#2a2a2e]"
            onClick={(e) => e.stopPropagation()}
          >
            {modalLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-[#ffbade] animate-spin" />
              </div>
            ) : (
              characterDetail && (
                <>
                  <div className="sticky top-0 bg-[#1a1a1f] p-4 border-b border-[#2a2a2e] flex items-center justify-between z-10">
                    <h3 className="text-lg font-semibold text-white">
                      {characterDetail.name}
                    </h3>
                    <button
                      onClick={closeModal}
                      className="text-[#aaaaaa] hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="flex gap-6 mb-6">
                      <img
                        src={characterDetail.imageUrl}
                        alt={characterDetail.name}
                        className="w-32 h-44 object-cover rounded-lg shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[#ffbade] text-sm font-medium mb-1">
                          {characterDetail.type}
                        </p>
                        {characterDetail.japanese && (
                          <p className="text-[#aaaaaa] text-sm mb-3">
                            {characterDetail.japanese}
                          </p>
                        )}
                        <div
                          className="text-[#aaaaaa] text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: characterDetail.bio }}
                        />
                      </div>
                    </div>

                    {characterDetail.animeApearances?.length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-3">
                          Anime Appearances
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {characterDetail.animeApearances.map((anime) => (
                            <Link
                              key={anime.id}
                              href={`/anime/${anime.id}`}
                              onClick={closeModal}
                              className="bg-[#242428] rounded-lg overflow-hidden hover:ring-1 hover:ring-[#ffbade]/50 transition-all"
                            >
                              <img
                                src={anime.poster}
                                alt={anime.title}
                                className="w-full aspect-[2/3] object-cover"
                              />
                              <div className="p-2">
                                <p className="text-white text-xs font-medium truncate">
                                  {anime.title}
                                </p>
                                <p className="text-[#aaaaaa] text-xs">
                                  {anime.role} &middot; {anime.type}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* Actor Detail Modal */}
      {modalType === "actor" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="bg-[#1a1a1f] rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-[#2a2a2e]"
            onClick={(e) => e.stopPropagation()}
          >
            {modalLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-[#ffbade] animate-spin" />
              </div>
            ) : (
              actorDetail && (
                <>
                  <div className="sticky top-0 bg-[#1a1a1f] p-4 border-b border-[#2a2a2e] flex items-center justify-between z-10">
                    <h3 className="text-lg font-semibold text-white">
                      {actorDetail.name}
                    </h3>
                    <button
                      onClick={closeModal}
                      className="text-[#aaaaaa] hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="flex gap-6 mb-6">
                      <img
                        src={actorDetail.imageUrl}
                        alt={actorDetail.name}
                        className="w-32 h-44 object-cover rounded-lg shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[#ffbade] text-sm font-medium mb-1">
                          {actorDetail.type}
                        </p>
                        {actorDetail.japanese && (
                          <p className="text-[#aaaaaa] text-sm mb-3">
                            {actorDetail.japanese}
                          </p>
                        )}
                        <div
                          className="text-[#aaaaaa] text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: actorDetail.bio }}
                        />
                      </div>
                    </div>

                    {actorDetail.voiceActingRoles?.length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-3">
                          Voice Acting Roles
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {actorDetail.voiceActingRoles.map((role) => (
                            <Link
                              key={`${role.anime.id}-${role.character.id}`}
                              href={`/anime/${role.anime.id}`}
                              onClick={closeModal}
                              className="bg-[#242428] rounded-lg overflow-hidden hover:ring-1 hover:ring-[#ffbade]/50 transition-all"
                            >
                              <img
                                src={role.anime.poster}
                                alt={role.anime.title}
                                className="w-full aspect-[2/3] object-cover"
                              />
                              <div className="p-2">
                                <p className="text-white text-xs font-medium truncate">
                                  {role.anime.title}
                                </p>
                                <p className="text-[#aaaaaa] text-xs truncate">
                                  as {role.character.name}
                                </p>
                                <p className="text-[#666666] text-xs">
                                  {role.anime.typeAndYear}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
}