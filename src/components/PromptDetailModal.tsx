import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { PromptItem } from '../types';

interface PromptDetailModalProps {
  item: PromptItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onRequestCopy: (text: string, onCopied: () => void) => void;
  onBack: (didGeneratePrompt: boolean) => void;
}

export const PromptDetailModal: React.FC<PromptDetailModalProps> = ({
  item,
  isFavorite,
  onToggleFavorite,
  onRequestCopy,
  onBack,
}) => {
  const [generated, setGenerated] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const words = useMemo(() => item.prompt.split(/\s+/).filter(Boolean), [item.prompt]);

  const handleGenerate = () => {
    setGenerated(true);
    setAnimKey((k) => k + 1);
  };

  const handleCopy = () => {
    onRequestCopy(item.prompt, () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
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
      {/* Top sticky bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 h-14 bg-[#0A0B0F]/85 backdrop-blur-md border-b border-white/10 pt-safe">
        <button
          type="button"
          onClick={() => onBack(generated)}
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
        {/* Image preview */}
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
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#F4F2ED]/80">{item.aspectRatio}</span>
                {item.modelTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9BA1B0]">{item.modelTag}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1 text-xl font-bold text-[#F4F2ED]">{item.title}</h1>
            </div>
          </div>
        </div>

        {/* Prompt Generation & Animated Montserrat Output */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#F4F2ED]">
                  AI Prompt Studio
                </h2>
                <p className="text-xs text-[#9BA1B0] mt-0.5">
                  Tap Generate Prompt to reveal the full structured prompt
                </p>
              </div>
              {generated && (
                <button
                  type="button"
                  onClick={handleGenerate}
                  aria-label="Replay reveal animation"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-[#E8C589] transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>

            {!generated ? (
              <div className="mt-6 rounded-2xl bg-[#0A0B0F] border border-dashed border-white/15 p-6 text-center">
                <p className="font-montserrat text-sm text-[#9BA1B0] leading-relaxed">
                  Ready to reveal the curated prompt crafted for{' '}
                  <span className="text-[#F4F2ED] font-semibold">{item.title}</span>.
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerate}
                  className="mt-5 w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-[#FF5733] to-[#E86A33] hover:brightness-110 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF5733]/25 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Prompt</span>
                </motion.button>
              </div>
            ) : (
              <motion.div
                key={animKey}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5"
              >
                <div className="relative rounded-2xl bg-[#0A0B0F] border border-[#E8C589]/35 p-5 overflow-hidden">
                  {/* Animated subtle shimmer sweep */}
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '150%' }}
                    transition={{ duration: 1.2, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#E8C589]/10 to-transparent"
                  />

                  <div className="flex items-center justify-between gap-2 mb-3 text-[11px] font-medium text-[#E8C589]">
                    <span>Prompt Ready · {words.length} words</span>
                    <span className="text-[#9BA1B0]">Montserrat Editorial</span>
                  </div>

                  {/* Kinetic Word-by-Word Animated Montserrat Reveal */}
                  <p className="font-montserrat text-[15px] sm:text-base font-medium leading-[1.8] text-[#F4F2ED] tracking-[0.01em] flex flex-wrap gap-x-1.5 gap-y-0.5">
                    {words.map((word, idx) => (
                      <motion.span
                        key={`${animKey}-${idx}`}
                        initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.022, 1.1),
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
                    onClick={handleCopy}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF5733]/20 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#1A1D28] hover:bg-[#232736] border border-white/10 text-[#F4F2ED] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        isFavorite ? 'fill-[#E8C589] text-[#E8C589]' : ''
                      }`}
                    />
                    <span>{isFavorite ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
