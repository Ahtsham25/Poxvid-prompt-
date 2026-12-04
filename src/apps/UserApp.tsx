import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Clapperboard,
  Compass,
  Menu,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { AppConfig, PromptItem, VideoPromptItem } from '../types';
import { DEFAULT_APP_CONFIG } from '../data/defaultConfig';
import { fetchAppConfig } from '../services/configStore';
import { PixvidLogoMark } from '../components/PixvidLogoMark';
import { SplashIntro } from '../components/SplashIntro';
import { NetflixAccordion } from '../components/NetflixAccordion';
import { PromptDetailModal } from '../components/PromptDetailModal';
import { VideoPromptGallery } from '../components/VideoPromptGallery';
import { VideoPromptDetailModal } from '../components/VideoPromptDetailModal';
import { FavoritesView } from '../components/FavoritesView';
import { PrivacyPolicyView } from '../components/PrivacyPolicyView';
import {
  BannerAdSlot,
  InterstitialAdModal,
  NativeAdCard,
  RewardedAdModal,
} from '../components/AdExperience';

type TabId = 'home' | 'video' | 'favorites' | 'privacy';

const FAVORITES_STORAGE_KEY = 'pixvid_favorites_v1';

async function copyTextSafely(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // fall through
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(ta);
  }
}

export const UserApp: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedVideoCategory, setSelectedVideoCategory] = useState<string>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shareToast, setShareToast] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Modal & Ad states
  const [activePrompt, setActivePrompt] = useState<PromptItem | null>(null);
  const [activeVideoPrompt, setActiveVideoPrompt] = useState<VideoPromptItem | null>(null);
  const [pendingRewardTarget, setPendingRewardTarget] = useState<
    | { kind: 'image'; item: PromptItem }
    | { kind: 'video'; item: VideoPromptItem }
    | null
  >(null);

  const [interstitialState, setInterstitialState] = useState<{
    open: boolean;
    label: string;
    afterClose?: () => void;
  }>({ open: false, label: 'Interstitial Ad' });

  // Alternate click counters
  const imageClickCountRef = useRef(0);
  const copyClickCountRef = useRef(0);

  const loadConfig = useCallback(async () => {
    const latest = await fetchAppConfig();
    setConfig(latest);
  }, []);

  useEffect(() => {
    loadConfig();
    const onFocus = () => {
      loadConfig();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [loadConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleOpenPrompt = useCallback(
    (item: PromptItem) => {
      imageClickCountRef.current += 1;
      const clickNum = imageClickCountRef.current;

      const { ads } = config;
      const shouldShowRewarded =
        ads.masterEnabled &&
        ads.rewarded.enabled &&
        (!ads.rewarded.alternateClick || clickNum % 2 === 0);

      if (shouldShowRewarded) {
        setPendingRewardTarget({ kind: 'image', item });
      } else {
        setActivePrompt(item);
      }
    },
    [config]
  );

  const handleOpenVideoPrompt = useCallback(
    (item: VideoPromptItem) => {
      imageClickCountRef.current += 1;
      const clickNum = imageClickCountRef.current;

      const { ads } = config;
      const shouldShowRewarded =
        ads.masterEnabled &&
        ads.rewarded.enabled &&
        (!ads.rewarded.alternateClick || clickNum % 2 === 0);

      if (shouldShowRewarded) {
        setPendingRewardTarget({ kind: 'video', item });
      } else {
        setActiveVideoPrompt(item);
      }
    },
    [config]
  );

  const handleRequestCopy = useCallback(
    async (text: string, onCopied: () => void) => {
      await copyTextSafely(text);
      copyClickCountRef.current += 1;
      const copyNum = copyClickCountRef.current;
      const { ads } = config;

      const shouldShowCopyAd =
        ads.masterEnabled &&
        ads.interstitial.enabled &&
        ads.interstitial.onAlternateCopy &&
        copyNum % 2 === 0;

      if (shouldShowCopyAd) {
        setInterstitialState({
          open: true,
          label: 'Sponsored Copy',
          afterClose: onCopied,
        });
      } else {
        onCopied();
      }
    },
    [config]
  );

  const handleBackFromDetail = useCallback(
    (didGeneratePrompt: boolean) => {
      setActivePrompt(null);
      setActiveVideoPrompt(null);
      const { ads } = config;
      if (
        didGeneratePrompt &&
        ads.masterEnabled &&
        ads.interstitial.enabled &&
        ads.interstitial.onBackAfterGenerate
      ) {
        setInterstitialState({
          open: true,
          label: 'Interstitial Ad',
        });
      }
    },
    [config]
  );

  const handleShareApp = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Pixvid Prompt',
          text: 'Discover AI Image & 3-Step Video Prompts on Pixvid Prompt.',
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await copyTextSafely(shareUrl);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  const featuredPrompts = useMemo(() => {
    const featured = config.prompts.filter((p) => p.featured);
    return featured.length > 0 ? featured : config.prompts.slice(0, 5);
  }, [config.prompts]);

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return config.prompts.filter((item) => {
      const catMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [config.prompts, selectedCategory, searchQuery]);

  const videoPromptsList = config.videoConfig.prompts || DEFAULT_APP_CONFIG.videoConfig.prompts;
  const videoCategoriesList =
    config.videoConfig.categories || DEFAULT_APP_CONFIG.videoConfig.categories;

  const navItems: {
    id: TabId;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Image Prompts', shortLabel: 'Home', icon: Compass },
    { id: 'video', label: 'Video Prompts', shortLabel: 'Video', icon: Clapperboard },
    { id: 'favorites', label: 'Favorites', shortLabel: 'Saved', icon: Bookmark },
    { id: 'privacy', label: 'Privacy Policy', shortLabel: 'Privacy', icon: ShieldCheck },
  ];

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0B0F] text-[#F4F2ED] pb-24">
      <AnimatePresence>
        {showSplash && (
          <SplashIntro
            appName={config.privacyPolicy.appName || 'Pixvid Prompt'}
            onFinish={() => setShowSplash(false)}
          />
        )}
      </AnimatePresence>

      {/* Top App Bar with Left Main Menu Button (☰), Brand, and Search/Favorites */}
      <header className="sticky top-0 z-30 bg-[#0A0B0F]/92 backdrop-blur-md border-b border-white/10 pt-safe">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Main Menu"
              className="min-h-[44px] min-w-[44px] -ml-1.5 flex items-center justify-center rounded-xl text-[#F4F2ED] hover:bg-white/10 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => selectTab('home')}
              className="flex items-center gap-2 whitespace-nowrap shrink-0 text-left"
            >
              <PixvidLogoMark size={30} animated />
              <span className="font-montserrat text-base sm:text-lg font-bold tracking-tight text-[#F4F2ED]">
                Pixvid Prompt
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'home' && activeTab !== 'video') {
                  setActiveTab('home');
                }
                setSearchOpen((prev) => !prev);
              }}
              aria-label="Toggle Search"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#F4F2ED] hover:bg-white/10 transition-colors"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => selectTab('favorites')}
              aria-label="Open Favorites"
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
                activeTab === 'favorites'
                  ? 'text-[#FF5733] bg-[#FF5733]/15'
                  : 'text-[#F4F2ED] hover:bg-white/10'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${
                  favoriteIds.length > 0 ? 'fill-[#E8C589] text-[#E8C589]' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        <AnimatePresence>
          {searchOpen && (activeTab === 'home' || activeTab === 'video') && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'video'
                    ? 'Search video prompts or categories...'
                    : 'Search image prompts, titles, or categories...'
                }
                className="w-full min-h-[42px] rounded-xl bg-[#13151D] border border-white/15 focus:border-[#E8C589] focus:outline-none px-4 text-sm text-[#F4F2ED] placeholder:text-[#9BA1B0]/60"
              />
            </div>
          )}
        </AnimatePresence>
      </header>

      {/* Slide-Out Main Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[290px] max-w-[82vw] h-full bg-[#13151D] border-r border-white/10 flex flex-col justify-between p-5 overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <PixvidLogoMark size={40} animated />
                    <div>
                      <div className="font-montserrat text-base font-bold text-[#F4F2ED]">
                        Pixvid Prompt
                      </div>
                      <div className="text-[11px] text-[#E8C589]">
                        AI Image &amp; Video Studio
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close Menu"
                    className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 text-[#9BA1B0] hover:text-[#F4F2ED] flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Drawer Main Menu Links */}
                <div className="mt-5 space-y-1.5">
                  <div className="px-2 pb-1 text-[11px] font-semibold text-[#9BA1B0]">
                    Main Menu
                  </div>
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTab(item.id)}
                        className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                          active
                            ? 'bg-[#FF5733] text-white'
                            : 'text-[#F4F2ED]/85 hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Drawer Quick Categories */}
                <div className="mt-6 pt-5 border-t border-white/10">
                  <div className="px-2 pb-2 text-[11px] font-semibold text-[#9BA1B0]">
                    Image Categories
                  </div>
                  <div className="space-y-1">
                    {['All', ...config.categories].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          selectTab('home');
                        }}
                        className={`w-full min-h-[40px] px-3.5 rounded-xl text-left text-xs font-medium transition-colors flex items-center justify-between ${
                          activeTab === 'home' && selectedCategory === cat
                            ? 'bg-[#E8C589]/15 text-[#E8C589]'
                            : 'text-[#9BA1B0] hover:bg-white/5 hover:text-[#F4F2ED]'
                        }`}
                      >
                        <span>{cat}</span>
                        <Sparkles className="w-3 h-3 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={handleShareApp}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0A0B0F] border border-white/10 text-xs font-semibold text-[#F4F2ED] flex items-center justify-center gap-2 hover:border-[#E8C589]/40"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#E8C589]" />
                  <span>{shareToast ? 'Link Copied!' : 'Share Pixvid Prompt'}</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-3.5 space-y-5">
        {/* Always-Visible Top Main Menu Strip */}
        <div
          aria-label="Top Main Menu"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 border transition-colors ${
                  active
                    ? 'bg-[#E8C589] text-[#0A0B0F] border-[#E8C589]'
                    : 'bg-[#13151D] text-[#9BA1B0] border-white/10 hover:text-[#F4F2ED]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'home' && (
          <>
            {/* Top Netflix-Style Expandable Featured Accordion */}
            <NetflixAccordion items={featuredPrompts} onSelectPrompt={handleOpenPrompt} />

            {/* Banner Ad Slot */}
            <BannerAdSlot ads={config.ads} />

            {/* Category Filter Tabs */}
            <section aria-label="Prompt Gallery">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-base sm:text-lg font-bold text-[#F4F2ED]">
                  Image Prompts
                </h2>
                <span className="text-xs text-[#9BA1B0] font-mono-nums">
                  {filteredPrompts.length} items
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                {['All', ...config.categories].map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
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

              {/* Image Prompt Gallery Grid */}
              {filteredPrompts.length === 0 ? (
                <div className="mt-4 rounded-3xl bg-[#13151D] border border-white/10 p-10 text-center">
                  <p className="text-sm font-medium text-[#F4F2ED]">
                    No prompts match this filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="mt-3 min-h-[40px] px-4 rounded-xl bg-[#1A1D28] text-xs font-semibold text-[#E8C589]"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {filteredPrompts.map((item, idx) => {
                    const isFav = favoriteIds.includes(item.id);
                    return (
                      <React.Fragment key={item.id}>
                        <article
                          onClick={() => handleOpenPrompt(item)}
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
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/20 to-transparent" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(item.id);
                              }}
                              aria-label={isFav ? 'Remove bookmark' : 'Bookmark prompt'}
                              className={`absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-xl backdrop-blur-md flex items-center justify-center transition-colors ${
                                isFav
                                  ? 'bg-[#FF5733] text-white'
                                  : 'bg-black/45 text-[#F4F2ED]/90 hover:bg-black/75'
                              }`}
                            >
                              <Bookmark
                                className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`}
                              />
                            </button>

                            <div className="absolute inset-x-0 bottom-0 p-3">
                              <div className="text-[11px] text-[#E8C589] font-medium truncate">
                                {item.category}
                              </div>
                              <h3 className="mt-0.5 text-sm font-bold text-[#F4F2ED] truncate">
                                {item.title}
                              </h3>
                            </div>
                          </div>
                        </article>

                        {idx === 3 &&
                          config.ads.masterEnabled &&
                          config.ads.native.enabled && <NativeAdCard ads={config.ads} />}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'video' && (
          <VideoPromptGallery
            videoPrompts={videoPromptsList}
            categories={videoCategoriesList}
            selectedCategory={selectedVideoCategory}
            onSelectCategory={setSelectedVideoCategory}
            searchQuery={searchQuery}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSelectVideoPrompt={handleOpenVideoPrompt}
            ads={config.ads}
          />
        )}

        {activeTab === 'favorites' && (
          <>
            <FavoritesView
              prompts={config.prompts}
              videoPrompts={videoPromptsList}
              favoriteIds={favoriteIds}
              onSelectPrompt={handleOpenPrompt}
              onSelectVideoPrompt={handleOpenVideoPrompt}
              onToggleFavorite={toggleFavorite}
            />
            <BannerAdSlot ads={config.ads} />
          </>
        )}

        {activeTab === 'privacy' && (
          <PrivacyPolicyView policy={config.privacyPolicy} />
        )}
      </main>

      {/* Always-Visible Bottom Navigation Bar */}
      <nav
        aria-label="Bottom Navigation Bar"
        className="fixed bottom-0 inset-x-0 z-30 bg-[#0A0B0F]/94 backdrop-blur-lg border-t border-white/10 pb-safe"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 h-14 items-center">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#FF5733]' : 'text-[#9BA1B0] hover:text-[#F4F2ED]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Image Prompt Detail + Kinetic Montserrat Reveal */}
      <AnimatePresence>
        {activePrompt && (
          <PromptDetailModal
            item={activePrompt}
            isFavorite={favoriteIds.includes(activePrompt.id)}
            onToggleFavorite={toggleFavorite}
            onRequestCopy={handleRequestCopy}
            onBack={handleBackFromDetail}
          />
        )}
      </AnimatePresence>

      {/* 3-Step Video Prompt Detail (Same Interface as Image Detail) */}
      <AnimatePresence>
        {activeVideoPrompt && (
          <VideoPromptDetailModal
            item={activeVideoPrompt}
            isFavorite={favoriteIds.includes(activeVideoPrompt.id)}
            onToggleFavorite={toggleFavorite}
            onRequestCopy={handleRequestCopy}
            onBack={handleBackFromDetail}
          />
        )}
      </AnimatePresence>

      {/* Alternate-Click Rewarded Ad */}
      <RewardedAdModal
        open={Boolean(pendingRewardTarget)}
        ads={config.ads}
        onRewardEarned={() => {
          const target = pendingRewardTarget;
          setPendingRewardTarget(null);
          if (!target) return;
          if (target.kind === 'image') {
            setActivePrompt(target.item);
          } else {
            setActiveVideoPrompt(target.item);
          }
        }}
        onCancel={() => setPendingRewardTarget(null)}
      />

      {/* Interstitial Ad (On Back after Prompt Generate OR Alternate Copy Click) */}
      <InterstitialAdModal
        open={interstitialState.open}
        ads={config.ads}
        contextLabel={interstitialState.label}
        onClose={() => {
          const cb = interstitialState.afterClose;
          setInterstitialState({ open: false, label: 'Interstitial Ad' });
          if (cb) cb();
        }}
      />
    </div>
  );
};
