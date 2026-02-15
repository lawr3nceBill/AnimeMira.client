import type { AnimeDetails } from "@/app/types";

interface AnimeInfoSidebarProps {
  animeData: AnimeDetails;
}

export default function AnimeInfoSidebar({ animeData }: AnimeInfoSidebarProps) {
  return (
    <div className="space-y-6">
      <div className="bg-[#1a1a1f] rounded-lg p-5">
        <h3 className="text-lg font-semibold text-white mb-4">Information</h3>
        <div className="space-y-3">
          {animeData.japanese && (
            <div>
              <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                Japanese
              </p>
              <p className="text-white text-sm">{animeData.japanese}</p>
            </div>
          )}
          <div>
            <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
              Type
            </p>
            <p className="text-white text-sm">{animeData.type}</p>
          </div>
          <div>
            <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
              Status
            </p>
            <p className="text-white text-sm">{animeData.status}</p>
          </div>
          {animeData.premiered && (
            <div>
              <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                Premiered
              </p>
              <p className="text-white text-sm">{animeData.premiered}</p>
            </div>
          )}
          {animeData.duration && (
            <div>
              <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                Duration
              </p>
              <p className="text-white text-sm">{animeData.duration}</p>
            </div>
          )}
          {animeData.studios && (
            <div>
              <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                Studios
              </p>
              <p className="text-white text-sm">{animeData.studios}</p>
            </div>
          )}
          {animeData.aired?.from && (
            <div>
              <p className="text-[#666666] text-xs uppercase tracking-wide mb-1">
                Aired
              </p>
              <p className="text-white text-sm">
                {animeData.aired.from} - {animeData.aired.to || "?"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
