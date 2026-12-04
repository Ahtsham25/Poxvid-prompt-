import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Sparkles, X, ShieldCheck } from 'lucide-react';
import { AdsConfig } from '../types';

interface BannerAdSlotProps {
  ads: AdsConfig;
}

export const BannerAdSlot: React.FC<BannerAdSlotProps> = ({ ads }) => {
  if (!ads.masterEnabled || !ads.banner.enabled) return null;

  const { banner } = ads;
  const href = banner.adLink?.trim() || '#';

  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel="noopener noreferrer"
      onClick={(e) => {
        if (href === '#') e.preventDefault();
      }}
      className="block w-full bg-[#13151D] border border-white/10 hover:border-[#E8C589]/40 rounded-xl px-3.5 py-2 transition-colors"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {banner.bannerImageUrl ? (
            <img
              src={banner.bannerImageUrl}
              alt={banner.bannerTitle}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/10"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-[#FF5733]/15 border border-[#FF5733]/30 flex items-center justify-center shrink-0 text-[#FF5733]">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] text-[#9BA1B0]">
              <span>Sponsored</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">
                {banner.provider === 'admob' ? banner.admobUnitId : 'Partner'}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#F4F2ED] truncate">
              {banner.bannerTitle || 'Sponsored Partner'}
            </p>
          </div>
        </div>
        <span className="shrink-0 px-3 py-1.5 rounded-lg bg-[#E8C589] text-[#0A0B0F] text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1">
          <span>{banner.bannerCta || 'Open'}</span>
          <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </a>
  );
};

interface NativeAdCardProps {
  ads: AdsConfig;
}

export const NativeAdCard: React.FC<NativeAdCardProps> = ({ ads }) => {
  if (!ads.masterEnabled || !ads.native.enabled) return null;
  const { native } = ads;
  const href = native.adLink?.trim() || '#';

  return (
    <div className="rounded-2xl bg-[#13151D] border border-[#E8C589]/25 p-4 flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 text-[11px] text-[#E8C589]">
          <span>Sponsored</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#9BA1B0] truncate">
            {native.provider === 'admob' ? native.admobUnitId : 'Native Offer'}
          </span>
        </div>
        <h3 className="mt-2 text-sm font-bold text-[#F4F2ED]">{native.title}</h3>
        <p className="mt-1 text-xs text-[#9BA1B0] leading-relaxed">{native.description}</p>
      </div>
      <a
        href={href}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel="noopener noreferrer"
        onClick={(e) => {
          if (href === '#') e.preventDefault();
        }}
        className="min-h-[40px] w-full rounded-xl bg-[#1F2330] hover:bg-[#272C3C] text-[#F4F2ED] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
      >
        <span>{native.ctaLabel || 'Learn More'}</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};

interface RewardedAdModalProps {
  open: boolean;
  ads: AdsConfig;
  onRewardEarned: () => void;
  onCancel: () => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  open,
  ads,
  onRewardEarned,
  onCancel,
}) => {
  const duration = Math.max(2, Math.min(15, ads.rewarded.rewardDurationSec || 5));
  const [secondsLeft, setSecondsLeft] = useState(duration);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(duration);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [open, duration]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#13151D] border border-[#E8C589]/30 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#E8C589]">
                Rewarded Ad · {ads.rewarded.provider === 'admob' ? 'AdMob Unit' : 'Sponsor Link'}
              </span>
              {secondsLeft === 0 ? (
                <button
                  type="button"
                  onClick={onRewardEarned}
                  className="min-h-[36px] px-3 rounded-lg bg-[#FF5733] text-white text-xs font-semibold"
                >
                  Continue
                </button>
              ) : (
                <span className="font-mono-nums text-xs text-[#9BA1B0]">
                  Unlocking in {secondsLeft}s
                </span>
              )}
            </div>

            <div className="mt-5 rounded-2xl bg-[#0A0B0F] border border-white/10 p-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FF5733]/15 text-[#FF5733] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-[#F4F2ED]">
                {ads.rewarded.headline || 'Unlocking Prompt Access'}
              </h3>
              <p className="mt-1.5 text-xs text-[#9BA1B0] break-all">
                {ads.rewarded.provider === 'admob'
                  ? `Unit: ${ads.rewarded.admobUnitId}`
                  : ads.rewarded.adLink || 'Sponsor partner showcase'}
              </p>

              {ads.rewarded.adLink && ads.rewarded.adLink.startsWith('http') && (
                <a
                  href={ads.rewarded.adLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A1D28] hover:bg-[#232736] text-[#E8C589] text-xs font-semibold transition-colors"
                >
                  <span>Visit Sponsor Offer</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-[#9BA1B0]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={secondsLeft > 0}
                onClick={onRewardEarned}
                className={`min-h-[44px] flex-1 rounded-xl text-xs font-semibold transition-colors ${
                  secondsLeft === 0
                    ? 'bg-[#FF5733] hover:bg-[#FF6D4D] text-white'
                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                }`}
              >
                {secondsLeft === 0 ? 'Claim Prompt & Open' : `Wait ${secondsLeft}s...`}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface InterstitialAdModalProps {
  open: boolean;
  ads: AdsConfig;
  contextLabel?: string;
  onClose: () => void;
}

export const InterstitialAdModal: React.FC<InterstitialAdModalProps> = ({
  open,
  ads,
  contextLabel = 'Interstitial Ad',
  onClose,
}) => {
  const [canDismiss, setCanDismiss] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCanDismiss(false);
    const t = setTimeout(() => setCanDismiss(true), 2200);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#13151D] border border-white/15 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#9BA1B0] font-medium">{contextLabel}</span>
              <button
                type="button"
                disabled={!canDismiss}
                onClick={onClose}
                aria-label="Close ad"
                className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors ${
                  canDismiss
                    ? 'bg-white/10 hover:bg-white/20 text-[#F4F2ED]'
                    : 'bg-white/5 text-white/30 cursor-not-allowed'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#0A0B0F] border border-white/10 p-6 text-center">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#E8C589]">
                Sponsored Showcase
              </p>
              <h3 className="mt-2 text-lg font-bold text-[#F4F2ED]">
                {ads.interstitial.headline || 'Featured Partner'}
              </h3>
              <p className="mt-2 text-xs text-[#9BA1B0] break-all">
                {ads.interstitial.provider === 'admob'
                  ? `AdMob Unit: ${ads.interstitial.admobUnitId}`
                  : ads.interstitial.adLink || 'Custom sponsor destination'}
              </p>

              {ads.interstitial.adLink && ads.interstitial.adLink.startsWith('http') && (
                <a
                  href={ads.interstitial.adLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full min-h-[44px] rounded-xl bg-[#E8C589] text-[#0A0B0F] text-xs font-bold"
                >
                  <span>Visit Sponsor</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <button
              type="button"
              disabled={!canDismiss}
              onClick={onClose}
              className={`mt-4 w-full min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
                canDismiss
                  ? 'bg-[#FF5733] hover:bg-[#FF6D4D] text-white'
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              {canDismiss ? 'Close & Continue' : 'Loading...'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
