import React from 'react';
import { Bookmark, ArrowUpRight, Clapperboard } from 'lucide-react';
import { PromptItem, VideoPromptItem } from '../types';

interface FavoritesViewProps {
  prompts: PromptItem[];
  videoPrompts?: VideoPromptItem[];
  favoriteIds: string[];
  onSelectPrompt: (item: PromptItem) => void;
  onSelectVideoPrompt?: (item: VideoPromptItem) => void;
  onToggleFavorite: (id: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  prompts,
  videoPrompts = [],
  favoriteIds,
  onSelectPrompt,
  onSelectVideoPrompt,
  onToggleFavorite,
}) => {
  const savedImagePrompts = prompts.filter((p) => favoriteIds.includes(p.id));
  const savedVideoPrompts = videoPrompts.filter((v) => favoriteIds.includes(v.id));
  const totalCount = savedImagePrompts.length + savedVideoPrompts.length;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-5">
        <h2 className="text-xl sm:text-2xl font-bold text-[#F4F2ED]">Saved Prompts</h2>
        <p className="mt-1 text-xs text-[#9BA1B0]">
          {totalCount} bookmarked prompt{totalCount === 1 ? '' : 's'} stored offline on
          your device
        </p>
      </div>

      {totalCount === 0 ? (
        <div className="rounded-3xl bg-[#13151D] border border-white/10 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1A1D28] text-[#E8C589] flex items-center justify-center mx-auto">
            <Bookmark className="w-5 h-5" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#F4F2ED]">
            No Saved Prompts Yet
          </h3>
          <p className="mt-1.5 text-xs text-[#9BA1B0] max-w-xs mx-auto">
            Tap the bookmark icon on any image or video prompt card to keep it one tap
            away.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {savedImagePrompts.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectPrompt(item)}
              className="group relative rounded-2xl overflow-hidden bg-[#13151D] border border-white/10 hover:border-[#E8C589]/45 cursor-pointer transition-all"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/30 to-transparent" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                  aria-label="Remove bookmark"
                  className="absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-xl bg-black/55 backdrop-blur-md text-[#FF5733] flex items-center justify-center"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#E8C589] font-medium truncate">
                  {item.category}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F4F2ED] truncate">
                    {item.title}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-[#9BA1B0] shrink-0" />
                </div>
              </div>
            </div>
          ))}

          {savedVideoPrompts.map((vItem) => (
            <div
              key={vItem.id}
              onClick={() => onSelectVideoPrompt?.(vItem)}
              className="group relative rounded-2xl overflow-hidden bg-[#13151D] border border-white/10 hover:border-[#E8C589]/45 cursor-pointer transition-all"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                <img
                  src={vItem.imageUrl}
                  alt={vItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/30 to-transparent" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(vItem.id);
                  }}
                  aria-label="Remove bookmark"
                  className="absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-xl bg-black/55 backdrop-blur-md text-[#FF5733] flex items-center justify-center"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>
              <div className="p-3">
                <div className="flex items-center gap-1 text-[11px] text-[#E8C589] font-medium truncate">
                  <Clapperboard className="w-3 h-3 shrink-0" />
                  <span>{vItem.category}</span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F4F2ED] truncate">
                    {vItem.title}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-[#9BA1B0] shrink-0" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
