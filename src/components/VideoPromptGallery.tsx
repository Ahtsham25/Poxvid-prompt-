import React, { useMemo } from 'react';
import { Clapperboard } from 'lucide-react';
import { PromptItem, VideoPromptItem } from '../types';
import { NetflixAccordion } from './NetflixAccordion';
import { BannerAdSlot, NativeAdCard } from './AdExperience';
import { AdsConfig } from '../types';
import { Bookmark } from 'lucide-react';

interface VideoPromptGalleryProps {
  videoPrompts: VideoPromptItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onSelectVideoPrompt: (item: VideoPromptItem) => void;
  ads: AdsConfig;
}

export const VideoPromptGallery: React.FC<VideoPromptGalleryProps> = ({
  videoPrompts,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  favoriteIds,
  onToggleFavorite,
  onSelectVideoPrompt,
  ads,
}) => {
  const featuredAsPromptItems: PromptItem[] = useMemo(() => {
    const featured = videoPrompts.filter((v) => v.featured);
    const list = featured.length > 0 ? featured : videoPrompts.slice(0, 4);
    return list.map((v) => ({
      id: v.id,
      title: v.title,
      category: v.category,
      imageUrl: v.imageUrl,
      prompt: v.step1Prompt,
      featured: v.featured,
      aspectRatio: v.aspectRatio,
      createdAt: v.createdAt,
      modelTag: v.modelTag,
    }));
  }, [videoPrompts]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videoPrompts.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.step1Prompt.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [videoPrompts, selectedCategory, searchQuery]);

  const countSteps = (item: VideoPromptItem) =>
    [item.step1Prompt, item.step2Prompt, item.step3Prompt].filter((s) =>
      Boolean(s && s.trim())
    ).length;

  return (
    <div className="space-y-5">
      {/* Same Top Netflix-Style Featured Accordion */}
      <NetflixAccordion
        items={featuredAsPromptItems}
        onSelectPrompt={(pItem) => {
          const found = videoPrompts.find((v) => v.id === pItem.id);
          if (found) onSelectVideoPrompt(found);
        }}
      />

      {/* Banner Ad Slot */}
      <BannerAdSlot ads={ads} />

      {/* Video Categories & Gallery Grid (Identical to Image Prompts) */}
      <section aria-label="Video Prompt Gallery">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Clapperboard className="w-4 h-4 text-[#E8C589]" />
            <h2 className="text-base sm:text-lg font-bold text-[#F4F2ED]">
              Video Prompts
            </h2>
          </div>
          <span className="text-xs text-[#9BA1B0] font-mono-nums">
            {filtered.length} items
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {['All', ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'bg-[#FF5733] text-white border-[#FF5733]'
                    : 'bg-[#13151D] text-[#9BA1B0] border-white/10 hover:text-[#F4F2ED]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-4 rounded-3xl bg-[#13151D] border border-white/10 p-10 text-center">
            <p className="text-sm font-medium text-[#F4F2ED]">
              No video prompts match this filter.
            </p>
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="mt-3 min-h-[40px] px-4 rounded-xl bg-[#1A1D28] text-xs font-semibold text-[#E8C589]"
            >
              Show All Video Prompts
            </button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((item, idx) => {
              const isFav = favoriteIds.includes(item.id);
              const stepCount = countSteps(item);
              return (
                <React.Fragment key={item.id}>
                  <article
                    onClick={() => onSelectVideoPrompt(item)}
                    className="group rounded-2xl overflow-hidden bg-[#13151D] border border-white/10 hover:border-[#E8C589]/45 cursor-pointer transition-all flex flex-col"
                  >
                    <div className="relative aspect-[3/4] bg-[#1A1D28] overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/25 to-transparent" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.id);
                        }}
                        aria-label={isFav ? 'Remove bookmark' : 'Bookmark video prompt'}
                        className={`absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-xl backdrop-blur-md flex items-center justify-center transition-colors ${
                          isFav
                            ? 'bg-[#FF5733] text-white'
                            : 'bg-black/45 text-[#F4F2ED]/90 hover:bg-black/75'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>

                      <div className="absolute inset-x-0 bottom-0 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#E8C589] font-medium truncate">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#F4F2ED]/80">
                            {stepCount} Step{stepCount > 1 ? 's' : ''}
                          </span>
                        </div>
                        <h3 className="mt-0.5 text-sm font-bold text-[#F4F2ED] truncate">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                  </article>

                  {idx === 3 && ads.masterEnabled && ads.native.enabled && (
                    <NativeAdCard ads={ads} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
