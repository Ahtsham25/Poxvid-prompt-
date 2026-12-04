import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PromptItem } from '../types';

interface NetflixAccordionProps {
  items: PromptItem[];
  onSelectPrompt: (item: PromptItem) => void;
}

export const NetflixAccordion: React.FC<NetflixAccordionProps> = ({
  items,
  onSelectPrompt,
}) => {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === activeId)
  );

  const handleCycle = (dir: -1 | 1) => {
    const nextIdx = (activeIndex + dir + items.length) % items.length;
    setActiveId(items[nextIdx].id);
  };

  const handleMobileScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    const children = Array.from(el.children) as HTMLElement[];
    let closestId = items[0]?.id;
    let minDistance = Infinity;

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.clientWidth / 2;
      const dist = Math.abs(center - childCenter);
      if (dist < minDistance && items[idx]) {
        minDistance = dist;
        closestId = items[idx].id;
      }
    });

    if (closestId && closestId !== activeId) {
      setActiveId(closestId);
    }
  };

  return (
    <section aria-label="Featured Prompt Accordion" className="w-full">
      <div className="flex items-center justify-between mb-2.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#F4F2ED]">
            Trending Showcase
          </h2>
          <p className="text-[11px] text-[#9BA1B0]">
            Swipe or tap any panel to expand
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCycle(-1)}
            aria-label="Previous featured prompt"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#13151D] border border-white/10 text-[#F4F2ED] hover:border-[#E8C589]/50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleCycle(1)}
            aria-label="Next featured prompt"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#13151D] border border-white/10 text-[#F4F2ED] hover:border-[#E8C589]/50 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop & Tablet Netflix-Style Horizontal Expanding Accordion */}
      <div className="hidden sm:flex gap-2.5 h-[300px] lg:h-[340px] w-full">
        {items.map((item) => {
          const isActive =
            item.id === activeId || (!activeId && item.id === items[0].id);
          return (
            <motion.div
              key={item.id}
              layout
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => {
                if (isActive) {
                  onSelectPrompt(item);
                } else {
                  setActiveId(item.id);
                }
              }}
              onMouseEnter={() => setActiveId(item.id)}
              className={`relative rounded-2xl overflow-hidden cursor-pointer border transition-colors ${
                isActive
                  ? 'flex-[3.5] border-[#E8C589]/55 shadow-xl shadow-black/40'
                  : 'flex-[0.8] border-white/10 hover:border-white/25'
              } bg-[#13151D]`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                  isActive ? 'scale-100' : 'scale-110 brightness-75'
                }`}
              />
              <div
                className={`absolute inset-0 transition-opacity duration-300 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/40 to-transparent opacity-95'
                    : 'bg-gradient-to-t from-[#0A0B0F]/95 via-[#0A0B0F]/45 to-transparent opacity-90'
                }`}
              />

              {isActive ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#E8C589] font-medium">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#9BA1B0]">
                        {item.modelTag || 'AI Prompt'}
                      </span>
                    </div>
                    <h3 className="mt-1 text-xl lg:text-2xl font-bold text-[#F4F2ED] truncate">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#F4F2ED]/75 line-clamp-2 font-montserrat max-w-xl">
                      {item.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPrompt(item);
                    }}
                    className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Generate</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : (
                <div className="absolute inset-x-0 bottom-4 flex justify-center px-2">
                  <span className="text-[11px] font-semibold tracking-wider text-[#F4F2ED]/85 [writing-mode:vertical-rl] rotate-180 max-h-36 truncate">
                    {item.title}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Mobile Netflix-Style Snap-Scroll Expandable Accordion */}
      <div
        ref={scrollContainerRef}
        onScroll={handleMobileScroll}
        className="sm:hidden flex gap-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1 -mx-4 px-4"
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <div
              key={item.id}
              onClick={() => {
                if (isActive) {
                  onSelectPrompt(item);
                } else {
                  setActiveId(item.id);
                }
              }}
              className={`snap-center shrink-0 relative h-[245px] rounded-2xl overflow-hidden border transition-all duration-300 bg-[#13151D] ${
                isActive
                  ? 'w-[76vw] border-[#E8C589]/55 shadow-lg shadow-black/40'
                  : 'w-[34vw] border-white/10 opacity-80'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <div className="flex items-center gap-1.5 text-[10px] text-[#E8C589] font-medium truncate">
                  <span>{item.category}</span>
                </div>
                <h3 className="mt-0.5 text-sm font-bold text-[#F4F2ED] truncate">
                  {item.title}
                </h3>
                {isActive && (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#F4F2ED]/75 line-clamp-1 font-montserrat">
                      {item.prompt}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPrompt(item);
                      }}
                      className="shrink-0 min-h-[34px] px-3 py-1 rounded-lg bg-[#FF5733] text-white text-[11px] font-semibold whitespace-nowrap"
                    >
                      Open
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Accordion Progress Bars */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Select ${item.title}`}
              onClick={() => setActiveId(item.id)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isActive ? 'w-6 bg-[#FF5733]' : 'w-2 bg-white/20 hover:bg-white/35'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};
