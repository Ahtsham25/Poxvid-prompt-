import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clapperboard,
  Copy,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { VideoPromptItem } from '../types';

interface VideoPromptDetailModalProps {
  item: VideoPromptItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onRequestCopy: (text: string, onCopied: () => void) => void;
  onBack: (didGenerateAnyStep: boolean) => void;
}

export const VideoPromptDetailModal: React.FC<VideoPromptDetailModalProps> = ({
  item,
  isFavorite,
  onToggleFavorite,
  onRequestCopy,
  onBack,
}) => {
  const steps = useMemo(() => {
    const list: { key: 'step1' | 'step2' | 'step3'; label: string; text: string }[] = [];
    if (item.step1Prompt?.trim()) {
      list.push({ key: 'step1', label: 'Step 1', text: item.step1Prompt.trim() });
    }
    if (item.step2Prompt?.trim()) {
      list.push({ key: 'step2', label: 'Step 2', text: item.step2Prompt.trim() });
    }
    if (item.step3Prompt?.trim()) {
      list.push({ key: 'step3', label: 'Step 3', text: item.step3Prompt.trim() });
    }
    return list.slice(0, 3);
  }, [item]);

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [revealedSteps, setRevealedSteps] = useState<Record<number, boolean>>({});
  const [animKeys, setAnimKeys] = useState<Record<number, number>>({});
  const [copiedStepIdx, setCopiedStepIdx] = useState<number | null>(null);

  const currentStep = steps[activeStepIdx] || steps[0];
  const isRevealed = Boolean(revealedSteps[activeStepIdx]);
  const currentWords = useMemo(
    () => (currentStep ? currentStep.text.split(/\s+/).filter(Boolean) : []),
    [currentStep]
  );

  const hasGeneratedAny = Object.values(revealedSteps).some(Boolean);

  const handleGenerateStep = () => {
    setRevealedSteps((prev) => ({ ...prev, [activeStepIdx]: true }));
    setAnimKeys((prev) => ({
      ...prev,
      [activeStepIdx]: (prev[activeStepIdx] || 0) + 1,
    }));
  };

  const handleCopyStep = () => {
    if (!currentStep) return;
    onRequestCopy(currentStep.text, () => {
      setCopiedStepIdx(activeStepIdx);
      setTimeout(() => setCopiedStepIdx(null), 2200);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-40 bg-[#0A0B0F] overflow-y-auto pb-28"
    >
      {/* Top sticky bar (Identical to Image Prompt Detail) */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 h-14 bg-[#0A0B0F]/85 backdrop-blur-md border-b border-white/10 pt-safe">
        <button
          type="button"
          onClick={() => onBack(hasGeneratedAny)}
          className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-2 text-sm font-medium text-[#F4F2ED] hover:text-[#E8C589] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <span className="text-sm font-semibold text-[#F4F2ED] truncate max-w-[55%]">
          {item.title}
        </span>

        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
            isFavorite
              ? 'text-[#FF5733] bg-[#FF5733]/15'
              : 'text-[#9BA1B0] hover:text-[#F4F2ED]'
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Video Thumbnail / Reference Image Preview */}
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl overflow-hidden bg-[#13151D] border border-white/10 shadow-2xl">
            <img
              src={item.imageUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[460px] object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/60 to-transparent">
              <div className="flex items-center gap-2 text-xs text-[#E8C589] font-medium">
                <Clapperboard className="w-3.5 h-3.5" />
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#F4F2ED]/80">
                  {steps.length} Part{steps.length > 1 ? 's' : ''}
                </span>
                {item.modelTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9BA1B0] truncate">{item.modelTag}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1 text-xl font-bold text-[#F4F2ED]">{item.title}</h1>
            </div>
          </div>
        </div>

        {/* 3-Step Video Prompt Generator Panel */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#F4F2ED]">
                  Video Prompt Steps ({steps.length})
                </h2>
                <p className="text-xs text-[#9BA1B0] mt-0.5">
                  Generate and copy each part in sequence for longer AI videos
                </p>
              </div>
              {isRevealed && (
                <button
                  type="button"
                  onClick={handleGenerateStep}
                  aria-label="Replay reveal animation"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-[#E8C589] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Step 1 / Step 2 / Step 3 Selector Tabs */}
            <div
              className={`mt-4 grid gap-2 ${
                steps.length === 3
                  ? 'grid-cols-3'
                  : steps.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {steps.map((stepItem, idx) => {
                const active = idx === activeStepIdx;
                const done = Boolean(revealedSteps[idx]);
                return (
                  <button
                    key={stepItem.key}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                      active
                        ? 'bg-[#FF5733] text-white border-[#FF5733]'
                        : done
                        ? 'bg-[#0A0B0F] text-[#E8C589] border-[#E8C589]/45'
                        : 'bg-[#0A0B0F] text-[#9BA1B0] border-white/10 hover:text-[#F4F2ED]'
                    }`}
                  >
                    <span>{stepItem.label}</span>
                    {done && !active && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>

            {!isRevealed ? (
              <div className="mt-5 rounded-2xl bg-[#0A0B0F] border border-dashed border-white/15 p-6 text-center">
                <p className="font-montserrat text-sm text-[#9BA1B0] leading-relaxed">
                  Tap below to reveal{' '}
                  <span className="text-[#F4F2ED] font-semibold">
                    {currentStep?.label}
                  </span>{' '}
                  for <span className="text-[#E8C589]">{item.title}</span>.
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerateStep}
                  className="mt-5 w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-[#FF5733] to-[#E86A33] hover:brightness-110 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF5733]/25 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate {currentStep?.label} Prompt</span>
                </motion.button>
              </div>
            ) : (
              <motion.div
                key={`${activeStepIdx}-${animKeys[activeStepIdx] || 0}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5"
              >
                <div className="relative rounded-2xl bg-[#0A0B0F] border border-[#E8C589]/35 p-5 overflow-hidden">
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '150%' }}
                    transition={{ duration: 1.2, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#E8C589]/10 to-transparent"
                  />

                  <div className="flex items-center justify-between gap-2 mb-3 text-[11px] font-medium text-[#E8C589]">
                    <span>
                      {currentStep?.label} Ready · {currentWords.length} words
                    </span>
                    <span className="text-[#9BA1B0]">Montserrat Editorial</span>
                  </div>

                  <p className="font-montserrat text-[15px] sm:text-base font-medium leading-[1.8] text-[#F4F2ED] tracking-[0.01em] flex flex-wrap gap-x-1.5 gap-y-0.5">
                    {currentWords.map((word, idx) => (
                      <motion.span
                        key={`${activeStepIdx}-${animKeys[activeStepIdx]}-${idx}`}
                        initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.02, 1.0),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        {word}
                      </motion.span>
                    ))}
                  </p>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row gap-3">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCopyStep}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF5733]/20 transition-colors"
                  >
                    {copiedStepIdx === activeStepIdx ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied {currentStep?.label}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy {currentStep?.label} Prompt</span>
                      </>
                    )}
                  </motion.button>

                  {activeStepIdx < steps.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx((i) => i + 1)}
                      className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#E8C589] text-[#0A0B0F] font-bold text-sm inline-flex items-center justify-center gap-2"
                    >
                      <span>Next: {steps[activeStepIdx + 1]?.label}</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
