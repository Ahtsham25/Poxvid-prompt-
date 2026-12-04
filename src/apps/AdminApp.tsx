import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Download,
  ExternalLink,
  FolderGit2,
  ImagePlus,
  Layers,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Shield,
  Sliders,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  AppConfig,
  AspectRatioType,
  GitHubRepoSettings,
  PromptItem,
  VideoPromptItem,
} from '../types';
import { DEFAULT_APP_CONFIG } from '../data/defaultConfig';
import {
  fetchAppConfig,
  getStoredGitHubSettings,
  pushSingleImageAndConfigToGitHub,
  saveAppConfigToBackend,
  saveStoredGitHubSettings,
  uploadCompressedImageToBackend,
} from '../services/configStore';
import {
  CompressedImageResult,
  compressImageFile,
  formatBytes,
} from '../utils/imageCompressor';
import { PixvidLogoMark } from '../components/PixvidLogoMark';

type AdminTab = 'prompts' | 'video' | 'ads' | 'privacy' | 'github';

export const AdminApp: React.FC = () => {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [activeTab, setActiveTab] = useState<AdminTab>('prompts');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Image Prompt Editor Form
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Cinematic');
  const [formNewCategory, setFormNewCategory] = useState('');
  const [formModelTag, setFormModelTag] = useState('Midjourney v6 / Flux');
  const [formAspectRatio, setFormAspectRatio] = useState<AspectRatioType>('3:4');
  const [formFeatured, setFormFeatured] = useState(true);
  const [formPromptText, setFormPromptText] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');

  // Video Prompt Editor Form (Up to 3 Steps)
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [vTitle, setVTitle] = useState('');
  const [vCategory, setVCategory] = useState('Documentary');
  const [vNewCategory, setVNewCategory] = useState('');
  const [vModelTag, setVModelTag] = useState('Veo / Kling / Sora');
  const [vAspectRatio, setVAspectRatio] = useState<AspectRatioType>('9:16');
  const [vFeatured, setVFeatured] = useState(true);
  const [vImageUrl, setVImageUrl] = useState('');
  const [vStep1, setVStep1] = useState('');
  const [vStep2, setVStep2] = useState('');
  const [vStep3, setVStep3] = useState('');

  // High-Ratio Image Compressor State (Shared between Image & Video thumbnails)
  const [compressQuality, setCompressQuality] = useState(0.72);
  const [compressMaxDim, setCompressMaxDim] = useState(860);
  const [compressedPreview, setCompressedPreview] =
    useState<CompressedImageResult | null>(null);
  const [pendingGitHubImage, setPendingGitHubImage] = useState<{
    repoPath: string;
    dataUrl: string;
  } | null>(null);

  // GitHub Repo Sync Settings
  const [ghSettings, setGhSettings] = useState<GitHubRepoSettings>(() =>
    getStoredGitHubSettings()
  );

  useEffect(() => {
    fetchAppConfig().then((loaded) => {
      setConfig(loaded);
      if (loaded.categories.length > 0) {
        setFormCategory(loaded.categories[0]);
      }
      if (loaded.videoConfig?.categories?.length) {
        setVCategory(loaded.videoConfig.categories[0]);
      }
    });
  }, []);

  const notify = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const notifyError = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  const handleImagePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'image' | 'video'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await compressImageFile(file, {
        maxDimension: compressMaxDim,
        quality: compressQuality,
        preferWebp: true,
      });
      setCompressedPreview(result);

      const uploadRes = await uploadCompressedImageToBackend(
        result.filename,
        result.dataUrl
      );
      if (target === 'image') {
        setFormImageUrl(uploadRes.imageUrl);
      } else {
        setVImageUrl(uploadRes.imageUrl);
      }
      setPendingGitHubImage({
        repoPath: uploadRes.repoPath,
        dataUrl: result.dataUrl,
      });
      notify(
        `Compressed ${formatBytes(result.originalBytes)} → ${formatBytes(
          result.compressedBytes
        )} (${result.savingsPercent}% saved)`
      );
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Image compression failed');
    }
  };

  const resetPromptForm = () => {
    setEditingPromptId(null);
    setFormTitle('');
    setFormCategory(config.categories[0] || 'Cinematic');
    setFormNewCategory('');
    setFormModelTag('Midjourney v6 / Flux');
    setFormAspectRatio('3:4');
    setFormFeatured(true);
    setFormPromptText('');
    setFormImageUrl('');
    setCompressedPreview(null);
    setPendingGitHubImage(null);
  };

  const resetVideoForm = () => {
    setEditingVideoId(null);
    setVTitle('');
    setVCategory(config.videoConfig.categories?.[0] || 'Documentary');
    setVNewCategory('');
    setVModelTag('Veo / Kling / Sora');
    setVAspectRatio('9:16');
    setVFeatured(true);
    setVImageUrl('');
    setVStep1('');
    setVStep2('');
    setVStep3('');
    setCompressedPreview(null);
    setPendingGitHubImage(null);
  };

  const handleEditPrompt = (item: PromptItem) => {
    setEditingPromptId(item.id);
    setFormTitle(item.title);
    setFormCategory(item.category);
    setFormModelTag(item.modelTag || 'Midjourney v6');
    setFormAspectRatio(item.aspectRatio);
    setFormFeatured(item.featured);
    setFormPromptText(item.prompt);
    setFormImageUrl(item.imageUrl);
    setCompressedPreview(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditVideoPrompt = (item: VideoPromptItem) => {
    setEditingVideoId(item.id);
    setVTitle(item.title);
    setVCategory(item.category);
    setVModelTag(item.modelTag || 'Veo / Kling / Sora');
    setVAspectRatio(item.aspectRatio);
    setVFeatured(item.featured);
    setVImageUrl(item.imageUrl);
    setVStep1(item.step1Prompt);
    setVStep2(item.step2Prompt || '');
    setVStep3(item.step3Prompt || '');
    setCompressedPreview(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const persistConfigEverywhere = async (nextConfig: AppConfig) => {
    setSaving(true);
    try {
      const saved = await saveAppConfigToBackend(nextConfig);
      let finalConfig = saved.config;

      if (ghSettings.owner && ghSettings.repo && ghSettings.token) {
        const ghRes = await pushSingleImageAndConfigToGitHub(
          ghSettings,
          finalConfig,
          pendingGitHubImage || undefined
        );
        if (ghRes.rawConfigUrl) {
          finalConfig = {
            ...finalConfig,
            remoteConfigUrl: ghRes.rawConfigUrl,
          };
        }
        setPendingGitHubImage(null);
        notify('Saved locally & pushed live to GitHub repository!');
      } else {
        notify(
          saved.via === 'api'
            ? 'Published live to Pixvid Prompt backend!'
            : 'Saved to device cache (configure GitHub Sync to push to User APKs).'
        );
      }

      setConfig(finalConfig);
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const resolveImageForGitHub = (currentUrl: string) => {
    if (
      pendingGitHubImage &&
      ghSettings.owner &&
      ghSettings.repo &&
      ghSettings.token
    ) {
      const branch = ghSettings.branch.trim() || 'main';
      return `https://raw.githubusercontent.com/${ghSettings.owner.trim()}/${ghSettings.repo.trim()}/${branch}/${pendingGitHubImage.repoPath}`;
    }
    return currentUrl;
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    const prompt = formPromptText.trim();
    const chosenCat = formNewCategory.trim() || formCategory;
    if (!title || !prompt || !formImageUrl) {
      notifyError('Please add an image, image name, category, and prompt text.');
      return;
    }

    const updatedCategories = config.categories.includes(chosenCat)
      ? config.categories
      : [...config.categories, chosenCat];
    const imageUrlToStore = resolveImageForGitHub(formImageUrl);

    const updatedPrompts = editingPromptId
      ? config.prompts.map((p) =>
          p.id === editingPromptId
            ? {
                ...p,
                title,
                category: chosenCat,
                imageUrl: imageUrlToStore,
                prompt,
                featured: formFeatured,
                aspectRatio: formAspectRatio,
                modelTag: formModelTag.trim(),
              }
            : p
        )
      : [
          {
            id: `p-${Date.now()}`,
            title,
            category: chosenCat,
            imageUrl: imageUrlToStore,
            prompt,
            featured: formFeatured,
            aspectRatio: formAspectRatio,
            createdAt: new Date().toISOString(),
            modelTag: formModelTag.trim(),
          },
          ...config.prompts,
        ];

    await persistConfigEverywhere({
      ...config,
      categories: updatedCategories,
      prompts: updatedPrompts,
    });
    resetPromptForm();
  };

  const handleSaveVideoPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = vTitle.trim();
    const step1 = vStep1.trim();
    const chosenCat = vNewCategory.trim() || vCategory;
    if (!title || !step1 || !vImageUrl) {
      notifyError(
        'Please add a video cover image, title, category, and at least Step 1 prompt.'
      );
      return;
    }

    const existingCats = config.videoConfig.categories || [];
    const updatedVideoCats = existingCats.includes(chosenCat)
      ? existingCats
      : [...existingCats, chosenCat];
    const imageUrlToStore = resolveImageForGitHub(vImageUrl);
    const currentVideoPrompts = config.videoConfig.prompts || [];

    const newEntry: VideoPromptItem = {
      id: editingVideoId || `vp-${Date.now()}`,
      title,
      category: chosenCat,
      imageUrl: imageUrlToStore,
      step1Prompt: step1,
      step2Prompt: vStep2.trim() || undefined,
      step3Prompt: vStep3.trim() || undefined,
      featured: vFeatured,
      aspectRatio: vAspectRatio,
      createdAt: new Date().toISOString(),
      modelTag: vModelTag.trim(),
    };

    const updatedVideoPrompts = editingVideoId
      ? currentVideoPrompts.map((vp) => (vp.id === editingVideoId ? newEntry : vp))
      : [newEntry, ...currentVideoPrompts];

    await persistConfigEverywhere({
      ...config,
      videoConfig: {
        ...config.videoConfig,
        categories: updatedVideoCats,
        prompts: updatedVideoPrompts,
      },
    });
    resetVideoForm();
  };

  const handleDeletePrompt = async (id: string) => {
    await persistConfigEverywhere({
      ...config,
      prompts: config.prompts.filter((p) => p.id !== id),
    });
  };

  const handleDeleteVideoPrompt = async (id: string) => {
    await persistConfigEverywhere({
      ...config,
      videoConfig: {
        ...config.videoConfig,
        prompts: (config.videoConfig.prompts || []).filter((vp) => vp.id !== id),
      },
    });
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'app-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const adminTabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'prompts', label: 'Image Prompts', icon: ImagePlus },
    { id: 'video', label: 'Video Prompts (3-Step)', icon: Clapperboard },
    { id: 'ads', label: 'Ads Manager', icon: Megaphone },
    { id: 'privacy', label: 'Privacy Policy', icon: Shield },
    { id: 'github', label: 'GitHub Repo Sync', icon: FolderGit2 },
  ];

  const videoPromptsList = config.videoConfig.prompts || [];
  const videoCategoriesList = config.videoConfig.categories || ['Documentary'];

  return (
    <div className="min-h-screen bg-[#0A0B0F] text-[#F4F2ED] pb-20">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-[#0A0B0F]/90 backdrop-blur-md border-b border-white/10 pt-safe">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <PixvidLogoMark size={36} animated={false} />
            <div className="min-w-0">
              <h1 className="font-montserrat text-base sm:text-lg font-bold text-[#F4F2ED] truncate">
                Pixvid Admin Studio
              </h1>
              <p className="text-[11px] text-[#E8C589] truncate">
                Remote Controller for Pixvid Prompt · v{config.version}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="min-h-[40px] px-3 rounded-xl bg-[#13151D] border border-white/10 text-xs font-medium text-[#9BA1B0] hover:text-[#F4F2ED] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => persistConfigEverywhere(config)}
              className="min-h-[40px] px-4 rounded-xl bg-[#FF5733] hover:bg-[#FF6D4D] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Syncing...' : 'Publish Live'}</span>
            </button>
          </div>
        </div>

        {/* Admin Section Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-3">
          {adminTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 border transition-colors ${
                  active
                    ? 'bg-[#E8C589] text-[#0A0B0F] border-[#E8C589]'
                    : 'bg-[#13151D] text-[#9BA1B0] border-white/10 hover:text-[#F4F2ED]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {statusMessage && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/35 px-4 py-3 text-xs font-medium text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="rounded-2xl bg-red-500/15 border border-red-500/35 px-4 py-3 text-xs font-medium text-red-200">
            {errorMessage}
          </div>
        )}

        {/* TAB 1: IMAGE PROMPTS & COMPRESSOR */}
        {activeTab === 'prompts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSavePrompt}
              className="lg:col-span-5 rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F2ED]">
                  {editingPromptId ? 'Edit Image Prompt' : 'Add Image Prompt'}
                </h2>
                {editingPromptId && (
                  <button
                    type="button"
                    onClick={resetPromptForm}
                    className="text-xs text-[#E8C589] hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* Built-in High-Ratio Compressor */}
              <div className="rounded-2xl bg-[#0A0B0F] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#E8C589] inline-flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>High-Ratio Image Compressor</span>
                  </span>
                  <span className="font-mono-nums text-[#9BA1B0]">
                    {Math.round(compressQuality * 100)}% · {compressMaxDim}px
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="text-[11px] text-[#9BA1B0]">
                    Quality ({Math.round(compressQuality * 100)}%)
                    <input
                      type="range"
                      min={0.35}
                      max={0.92}
                      step={0.05}
                      value={compressQuality}
                      onChange={(e) => setCompressQuality(Number(e.target.value))}
                      className="w-full mt-1 accent-[#FF5733]"
                    />
                  </label>
                  <label className="text-[11px] text-[#9BA1B0]">
                    Max Size ({compressMaxDim}px)
                    <input
                      type="range"
                      min={480}
                      max={1200}
                      step={60}
                      value={compressMaxDim}
                      onChange={(e) => setCompressMaxDim(Number(e.target.value))}
                      className="w-full mt-1 accent-[#E8C589]"
                    />
                  </label>
                </div>

                <label className="block cursor-pointer rounded-xl border border-dashed border-[#E8C589]/40 bg-[#13151D] hover:bg-[#191C27] p-4 text-center transition-colors">
                  <UploadCloud className="w-5 h-5 text-[#E8C589] mx-auto" />
                  <span className="mt-1.5 block text-xs font-semibold text-[#F4F2ED]">
                    Select Image to Auto-Compress (WebP)
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#9BA1B0]">
                    Saves to GitHub folder public/data/images/
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImagePick(e, 'image')}
                    className="hidden"
                  />
                </label>

                {compressedPreview && (
                  <div className="flex items-center justify-between text-[11px] font-mono-nums bg-[#13151D] rounded-xl px-3 py-2 border border-emerald-500/30 text-emerald-300">
                    <span>
                      {formatBytes(compressedPreview.originalBytes)} →{' '}
                      {formatBytes(compressedPreview.compressedBytes)}
                    </span>
                    <span>-{compressedPreview.savingsPercent}%</span>
                  </div>
                )}

                {formImageUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={formImageUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-white/15"
                    />
                    <input
                      type="text"
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      placeholder="Or paste image URL"
                      className="flex-1 min-h-[40px] rounded-xl bg-[#13151D] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                  Image Name / Title
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., Neon Rain Cyber Ronin"
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3.5 text-sm text-[#F4F2ED]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  >
                    {config.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    Or New Category
                  </label>
                  <input
                    type="text"
                    value={formNewCategory}
                    onChange={(e) => setFormNewCategory(e.target.value)}
                    placeholder="e.g., Portrait"
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    Aspect Ratio
                  </label>
                  <select
                    value={formAspectRatio}
                    onChange={(e) =>
                      setFormAspectRatio(e.target.value as AspectRatioType)
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  >
                    <option value="3:4">3:4 Portrait</option>
                    <option value="4:3">4:3 Landscape</option>
                    <option value="1:1">1:1 Square</option>
                    <option value="16:9">16:9 Cinema</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    AI Model Label
                  </label>
                  <input
                    type="text"
                    value={formModelTag}
                    onChange={(e) => setFormModelTag(e.target.value)}
                    placeholder="Midjourney v6"
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                  Prompt Text (Montserrat)
                </label>
                <textarea
                  rows={4}
                  required
                  value={formPromptText}
                  onChange={(e) => setFormPromptText(e.target.value)}
                  placeholder="Write the full detailed AI prompt..."
                  className="w-full rounded-xl bg-[#0A0B0F] border border-white/10 p-3.5 text-sm font-montserrat text-[#F4F2ED]"
                />
              </div>

              <label className="flex items-center justify-between rounded-xl bg-[#0A0B0F] border border-white/10 px-3.5 py-2.5 cursor-pointer">
                <span className="text-xs font-medium text-[#F4F2ED]">
                  Show in Top Netflix Accordion
                </span>
                <input
                  type="checkbox"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#FF5733]"
                />
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] rounded-2xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingPromptId ? 'Update & Save Prompt' : 'Save Image Prompt'}
                </span>
              </button>
            </form>

            {/* Existing Image Prompts List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F2ED]">
                  Image Prompt Library ({config.prompts.length})
                </h2>
                <span className="text-xs text-[#9BA1B0]">
                  {config.categories.length} Categories
                </span>
              </div>

              {/* Editable Categories Strip */}
              <div className="rounded-2xl bg-[#13151D] border border-white/10 p-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-[#9BA1B0] mr-1">
                  Categories:
                </span>
                {config.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1 text-xs text-[#F4F2ED]"
                  >
                    <span>{cat}</span>
                    {config.categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfig({
                            ...config,
                            categories: config.categories.filter((c) => c !== cat),
                          })
                        }
                        aria-label={`Remove category ${cat}`}
                        className="text-[#9BA1B0] hover:text-red-400"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <div className="space-y-3">
                {config.prompts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#13151D] border border-white/10 p-3.5 flex items-start gap-3.5"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-20 rounded-xl object-cover shrink-0 bg-[#0A0B0F]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[#E8C589] font-medium">
                        <span>{item.category}</span>
                        {item.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FF5733]">Featured</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#F4F2ED] truncate mt-0.5">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#9BA1B0] line-clamp-2 font-montserrat">
                        {item.prompt}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditPrompt(item)}
                        aria-label={`Edit ${item.title}`}
                        className="min-h-[36px] min-w-[36px] rounded-xl bg-white/5 hover:bg-white/10 text-[#E8C589] flex items-center justify-center"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePrompt(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="min-h-[36px] min-w-[36px] rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VIDEO PROMPTS (3-STEP MAX, SAME CARD INTERFACE) */}
        {activeTab === 'video' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveVideoPrompt}
              className="lg:col-span-5 rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F2ED]">
                  {editingVideoId
                    ? 'Edit 3-Step Video Prompt'
                    : 'Add Video Prompt (Up to 3 Steps)'}
                </h2>
                {editingVideoId && (
                  <button
                    type="button"
                    onClick={resetVideoForm}
                    className="text-xs text-[#E8C589] hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* Video Cover Image Compressor */}
              <div className="rounded-2xl bg-[#0A0B0F] border border-white/10 p-4 space-y-3">
                <label className="block cursor-pointer rounded-xl border border-dashed border-[#E8C589]/40 bg-[#13151D] hover:bg-[#191C27] p-4 text-center transition-colors">
                  <UploadCloud className="w-5 h-5 text-[#E8C589] mx-auto" />
                  <span className="mt-1.5 block text-xs font-semibold text-[#F4F2ED]">
                    Upload &amp; Compress Video Thumbnail
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#9BA1B0]">
                    Auto-compressed WebP · {Math.round(compressQuality * 100)}% quality
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImagePick(e, 'video')}
                    className="hidden"
                  />
                </label>

                {vImageUrl && (
                  <div className="flex items-center gap-3">
                    <img
                      src={vImageUrl}
                      alt="Video preview"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-white/15"
                    />
                    <input
                      type="text"
                      value={vImageUrl}
                      onChange={(e) => setVImageUrl(e.target.value)}
                      placeholder="Or paste image URL"
                      className="flex-1 min-h-[40px] rounded-xl bg-[#13151D] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                  Video Title
                </label>
                <input
                  type="text"
                  required
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  placeholder="e.g., Midnight Kyoto Rain Sequence"
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3.5 text-sm text-[#F4F2ED]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    Video Category
                  </label>
                  <select
                    value={vCategory}
                    onChange={(e) => setVCategory(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  >
                    {videoCategoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#F4F2ED] mb-1.5">
                    Or New Category
                  </label>
                  <input
                    type="text"
                    value={vNewCategory}
                    onChange={(e) => setVNewCategory(e.target.value)}
                    placeholder="e.g., Reels"
                    className="w-full min-h-[44px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={vAspectRatio}
                  onChange={(e) =>
                    setVAspectRatio(e.target.value as AspectRatioType)
                  }
                  className="min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                >
                  <option value="9:16">9:16 Reels / Shorts</option>
                  <option value="16:9">16:9 YouTube</option>
                  <option value="1:1">1:1 Square</option>
                  <option value="3:4">3:4 Portrait</option>
                </select>
                <input
                  type="text"
                  value={vModelTag}
                  onChange={(e) => setVModelTag(e.target.value)}
                  placeholder="Veo / Kling / Sora"
                  className="min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E8C589] mb-1">
                  Step 1 Prompt (Required)
                </label>
                <textarea
                  rows={3}
                  required
                  value={vStep1}
                  onChange={(e) => setVStep1(e.target.value)}
                  placeholder="Part 1 (0-5s) video prompt..."
                  className="w-full rounded-xl bg-[#0A0B0F] border border-white/10 p-3 text-xs font-montserrat text-[#F4F2ED]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9BA1B0] mb-1">
                  Step 2 Prompt (Optional — for longer video)
                </label>
                <textarea
                  rows={3}
                  value={vStep2}
                  onChange={(e) => setVStep2(e.target.value)}
                  placeholder="Part 2 (5-10s) continuation prompt..."
                  className="w-full rounded-xl bg-[#0A0B0F] border border-white/10 p-3 text-xs font-montserrat text-[#F4F2ED]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9BA1B0] mb-1">
                  Step 3 Prompt (Optional — max 3 steps)
                </label>
                <textarea
                  rows={3}
                  value={vStep3}
                  onChange={(e) => setVStep3(e.target.value)}
                  placeholder="Part 3 (10-15s) ending shot prompt..."
                  className="w-full rounded-xl bg-[#0A0B0F] border border-white/10 p-3 text-xs font-montserrat text-[#F4F2ED]"
                />
              </div>

              <label className="flex items-center justify-between rounded-xl bg-[#0A0B0F] border border-white/10 px-3.5 py-2.5 cursor-pointer">
                <span className="text-xs font-medium text-[#F4F2ED]">
                  Show in Video Tab Netflix Accordion
                </span>
                <input
                  type="checkbox"
                  checked={vFeatured}
                  onChange={(e) => setVFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#FF5733]"
                />
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] rounded-2xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingVideoId ? 'Update Video Prompt' : 'Save Video Prompt'}
                </span>
              </button>
            </form>

            {/* Existing Video Prompts List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F2ED]">
                  Video Prompt Library ({videoPromptsList.length})
                </h2>
                <span className="text-xs text-[#9BA1B0]">Max 3 Steps per Video</span>
              </div>

              <div className="rounded-2xl bg-[#13151D] border border-white/10 p-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-[#9BA1B0] mr-1">
                  Video Categories:
                </span>
                {videoCategoriesList.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1 text-xs text-[#F4F2ED]"
                  >
                    <span>{cat}</span>
                    {videoCategoriesList.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfig({
                            ...config,
                            videoConfig: {
                              ...config.videoConfig,
                              categories: videoCategoriesList.filter((c) => c !== cat),
                            },
                          })
                        }
                        aria-label={`Remove video category ${cat}`}
                        className="text-[#9BA1B0] hover:text-red-400"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <div className="space-y-3">
                {videoPromptsList.map((vp) => {
                  const stepsCount = [
                    vp.step1Prompt,
                    vp.step2Prompt,
                    vp.step3Prompt,
                  ].filter((s) => Boolean(s?.trim())).length;

                  return (
                    <div
                      key={vp.id}
                      className="rounded-2xl bg-[#13151D] border border-white/10 p-3.5 flex items-start gap-3.5"
                    >
                      <img
                        src={vp.imageUrl}
                        alt={vp.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 rounded-xl object-cover shrink-0 bg-[#0A0B0F]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px] text-[#E8C589] font-medium">
                          <span>{vp.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#FF5733]">
                            {stepsCount} Step{stepsCount > 1 ? 's' : ''}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#F4F2ED] truncate mt-0.5">
                          {vp.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#9BA1B0] line-clamp-2 font-montserrat">
                          {vp.step1Prompt}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditVideoPrompt(vp)}
                          aria-label={`Edit ${vp.title}`}
                          className="min-h-[36px] min-w-[36px] rounded-xl bg-white/5 hover:bg-white/10 text-[#E8C589] flex items-center justify-center"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideoPrompt(vp.id)}
                          aria-label={`Delete ${vp.title}`}
                          className="min-h-[36px] min-w-[36px] rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ADS MANAGER */}
        {activeTab === 'ads' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#F4F2ED]">
                  Universal Ads Manager
                </h2>
                <p className="text-xs text-[#9BA1B0] mt-0.5">
                  Paste any direct ad link, sponsor URL, or AdMob Unit ID. Changes sync live.
                </p>
              </div>
              <label className="flex items-center gap-3 cursor-pointer bg-[#0A0B0F] border border-white/10 rounded-xl px-4 py-2.5">
                <span className="text-xs font-semibold text-[#F4F2ED]">
                  Master Ads Enabled
                </span>
                <input
                  type="checkbox"
                  checked={config.ads.masterEnabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: { ...config.ads, masterEnabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-[#FF5733]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Rewarded Ad Card */}
              <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#F4F2ED]">
                    Rewarded Ad (Image &amp; Video Click)
                  </h3>
                  <input
                    type="checkbox"
                    checked={config.ads.rewarded.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          rewarded: {
                            ...config.ads.rewarded,
                            enabled: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#FF5733]"
                  />
                </div>

                <label className="flex items-center justify-between text-xs bg-[#0A0B0F] rounded-xl px-3.5 py-2.5 border border-white/10">
                  <span>Alternate Click Rule (1st free, 2nd shows Rewarded Ad)</span>
                  <input
                    type="checkbox"
                    checked={config.ads.rewarded.alternateClick}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          rewarded: {
                            ...config.ads.rewarded,
                            alternateClick: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#E8C589]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#9BA1B0] mb-1">
                      Ad Source Type
                    </label>
                    <select
                      value={config.ads.rewarded.provider}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          ads: {
                            ...config.ads,
                            rewarded: {
                              ...config.ads.rewarded,
                              provider: e.target.value as 'custom_link' | 'admob',
                            },
                          },
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                    >
                      <option value="custom_link">Custom Ad Link / URL</option>
                      <option value="admob">AdMob Unit ID</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9BA1B0] mb-1">
                      Countdown (Seconds)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={15}
                      value={config.ads.rewarded.rewardDurationSec}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          ads: {
                            ...config.ads,
                            rewarded: {
                              ...config.ads.rewarded,
                              rewardDurationSec: Number(e.target.value) || 5,
                            },
                          },
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs font-mono-nums text-[#F4F2ED]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#9BA1B0] mb-1">
                    Paste Rewarded Ad Link
                  </label>
                  <input
                    type="url"
                    value={config.ads.rewarded.adLink}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          rewarded: { ...config.ads.rewarded, adLink: e.target.value },
                        },
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9BA1B0] mb-1">
                    Rewarded Ad Headline
                  </label>
                  <input
                    type="text"
                    value={config.ads.rewarded.headline}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          rewarded: {
                            ...config.ads.rewarded,
                            headline: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9BA1B0] mb-1">
                    AdMob Rewarded Unit ID
                  </label>
                  <input
                    type="text"
                    value={config.ads.rewarded.admobUnitId}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          rewarded: {
                            ...config.ads.rewarded,
                            admobUnitId: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs font-mono-nums text-[#F4F2ED]"
                  />
                </div>
              </div>

              {/* Interstitial Ad Card */}
              <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#F4F2ED]">
                    Interstitial Ad (Back &amp; Copy)
                  </h3>
                  <input
                    type="checkbox"
                    checked={config.ads.interstitial.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          interstitial: {
                            ...config.ads.interstitial,
                            enabled: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#FF5733]"
                  />
                </div>

                <label className="flex items-center justify-between text-xs bg-[#0A0B0F] rounded-xl px-3.5 py-2.5 border border-white/10">
                  <span>Show on Back after Generating Prompt</span>
                  <input
                    type="checkbox"
                    checked={config.ads.interstitial.onBackAfterGenerate}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          interstitial: {
                            ...config.ads.interstitial,
                            onBackAfterGenerate: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#E8C589]"
                  />
                </label>

                <label className="flex items-center justify-between text-xs bg-[#0A0B0F] rounded-xl px-3.5 py-2.5 border border-white/10">
                  <span>Show on Alternate Copy Prompt Click</span>
                  <input
                    type="checkbox"
                    checked={config.ads.interstitial.onAlternateCopy}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          interstitial: {
                            ...config.ads.interstitial,
                            onAlternateCopy: e.target.checked,
                          },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#E8C589]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#9BA1B0] mb-1">
                      Ad Source Type
                    </label>
                    <select
                      value={config.ads.interstitial.provider}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          ads: {
                            ...config.ads,
                            interstitial: {
                              ...config.ads.interstitial,
                              provider: e.target.value as 'custom_link' | 'admob',
                            },
                          },
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                    >
                      <option value="custom_link">Custom Ad Link</option>
                      <option value="admob">AdMob Unit ID</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9BA1B0] mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      value={config.ads.interstitial.headline}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          ads: {
                            ...config.ads,
                            interstitial: {
                              ...config.ads.interstitial,
                              headline: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#9BA1B0] mb-1">
                    Paste Interstitial Ad Link
                  </label>
                  <input
                    type="url"
                    value={config.ads.interstitial.adLink}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          interstitial: {
                            ...config.ads.interstitial,
                            adLink: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9BA1B0] mb-1">
                    AdMob Interstitial Unit ID
                  </label>
                  <input
                    type="text"
                    value={config.ads.interstitial.admobUnitId}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          interstitial: {
                            ...config.ads.interstitial,
                            admobUnitId: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs font-mono-nums text-[#F4F2ED]"
                  />
                </div>
              </div>

              {/* Banner Ad Card */}
              <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#F4F2ED]">Banner Ad</h3>
                  <input
                    type="checkbox"
                    checked={config.ads.banner.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          banner: { ...config.ads.banner, enabled: e.target.checked },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#FF5733]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={config.ads.banner.provider}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          banner: {
                            ...config.ads.banner,
                            provider: e.target.value as 'custom_link' | 'admob',
                          },
                        },
                      })
                    }
                    className="min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  >
                    <option value="custom_link">Custom Ad Link</option>
                    <option value="admob">AdMob Unit ID</option>
                  </select>
                  <input
                    type="text"
                    value={config.ads.banner.bannerCta}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          banner: { ...config.ads.banner, bannerCta: e.target.value },
                        },
                      })
                    }
                    placeholder="CTA Label"
                    className="min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  />
                </div>

                <input
                  type="text"
                  value={config.ads.banner.bannerTitle}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        banner: { ...config.ads.banner, bannerTitle: e.target.value },
                      },
                    })
                  }
                  placeholder="Banner Title"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="url"
                  value={config.ads.banner.bannerImageUrl}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        banner: { ...config.ads.banner, bannerImageUrl: e.target.value },
                      },
                    })
                  }
                  placeholder="Optional Banner Thumbnail Image URL"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="url"
                  value={config.ads.banner.adLink}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        banner: { ...config.ads.banner, adLink: e.target.value },
                      },
                    })
                  }
                  placeholder="Paste Banner Destination Link"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="text"
                  value={config.ads.banner.admobUnitId}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        banner: { ...config.ads.banner, admobUnitId: e.target.value },
                      },
                    })
                  }
                  placeholder="AdMob Banner Unit ID"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs font-mono-nums text-[#F4F2ED]"
                />
              </div>

              {/* Native Ad Card */}
              <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#F4F2ED]">
                    Native Feed Ad
                  </h3>
                  <input
                    type="checkbox"
                    checked={config.ads.native.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          native: { ...config.ads.native, enabled: e.target.checked },
                        },
                      })
                    }
                    className="w-4 h-4 accent-[#FF5733]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={config.ads.native.provider}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          native: {
                            ...config.ads.native,
                            provider: e.target.value as 'custom_link' | 'admob',
                          },
                        },
                      })
                    }
                    className="min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  >
                    <option value="custom_link">Custom Ad Link</option>
                    <option value="admob">AdMob Unit ID</option>
                  </select>
                  <input
                    type="text"
                    value={config.ads.native.ctaLabel}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        ads: {
                          ...config.ads,
                          native: { ...config.ads.native, ctaLabel: e.target.value },
                        },
                      })
                    }
                    placeholder="Button Label"
                    className="min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                  />
                </div>

                <input
                  type="text"
                  value={config.ads.native.title}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        native: { ...config.ads.native, title: e.target.value },
                      },
                    })
                  }
                  placeholder="Native Card Headline"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="text"
                  value={config.ads.native.description}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        native: { ...config.ads.native, description: e.target.value },
                      },
                    })
                  }
                  placeholder="Native Description"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="url"
                  value={config.ads.native.adLink}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        native: { ...config.ads.native, adLink: e.target.value },
                      },
                    })
                  }
                  placeholder="Paste Native Ad Link"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs text-[#F4F2ED]"
                />

                <input
                  type="text"
                  value={config.ads.native.admobUnitId}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      ads: {
                        ...config.ads,
                        native: { ...config.ads.native, admobUnitId: e.target.value },
                      },
                    })
                  }
                  placeholder="AdMob Native Unit ID"
                  className="w-full min-h-[40px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-xs font-mono-nums text-[#F4F2ED]"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PRIVACY POLICY EDITOR */}
        {activeTab === 'privacy' && (
          <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 sm:p-6 space-y-5 max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#F4F2ED]">
                  Privacy Policy Live Editor
                </h2>
                <p className="text-xs text-[#9BA1B0] mt-0.5">
                  Host your Privacy Policy on Google Sites (paste link below) and/or edit
                  the summary sections anytime without rebuilding the user APK.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const plainText = [
                      `Privacy Policy — ${config.privacyPolicy.appName}`,
                      `Effective Date: ${config.privacyPolicy.effectiveDate}`,
                      '',
                      config.privacyPolicy.intro,
                      '',
                      ...config.privacyPolicy.sections.flatMap((s) => [s.title, s.body, '']),
                      `Contact: ${config.privacyPolicy.contactEmail}`,
                    ].join('\n');
                    navigator.clipboard?.writeText(plainText);
                    notify('Privacy Policy text copied! Paste directly into Google Sites.');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#0A0B0F] border border-white/10 text-xs font-semibold text-[#F4F2ED] hover:border-[#E8C589]/50"
                >
                  Copy Text for Google Sites
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      privacyPolicy: {
                        ...config.privacyPolicy,
                        sections: [
                          ...config.privacyPolicy.sections,
                          {
                            id: `sec-${Date.now()}`,
                            title: `${
                              config.privacyPolicy.sections.length + 1
                            }. New Policy Section`,
                            body: 'Describe data handling or Play Store compliance details here.',
                          },
                        ],
                      },
                    })
                  }
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#1A1D28] text-xs font-semibold text-[#E8C589] inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </button>
              </div>
            </div>

            {/* Google Sites / External URL Mode Box */}
            <div className="rounded-2xl bg-[#0A0B0F] border border-[#E8C589]/30 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#E8C589] font-semibold mb-1">
                    Privacy Policy Source Mode
                  </label>
                  <select
                    value={config.privacyPolicy.mode || 'in_app'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        privacyPolicy: {
                          ...config.privacyPolicy,
                          mode: e.target.value as 'in_app' | 'external_url',
                        },
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl bg-[#13151D] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  >
                    <option value="external_url">Google Sites / External URL</option>
                    <option value="in_app">In-App Policy Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[#E8C589] font-semibold mb-1">
                    Google Sites Privacy Policy URL
                  </label>
                  <input
                    type="url"
                    value={config.privacyPolicy.externalUrl || ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        privacyPolicy: {
                          ...config.privacyPolicy,
                          externalUrl: e.target.value,
                        },
                      })
                    }
                    placeholder="https://sites.google.com/view/pixvid-prompt-privacy"
                    className="w-full min-h-[42px] rounded-xl bg-[#13151D] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  App Name
                </label>
                <input
                  type="text"
                  value={config.privacyPolicy.appName}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      privacyPolicy: {
                        ...config.privacyPolicy,
                        appName: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  Effective Date
                </label>
                <input
                  type="text"
                  value={config.privacyPolicy.effectiveDate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      privacyPolicy: {
                        ...config.privacyPolicy,
                        effectiveDate: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={config.privacyPolicy.contactEmail}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      privacyPolicy: {
                        ...config.privacyPolicy,
                        contactEmail: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#9BA1B0] mb-1">
                Introduction Paragraph
              </label>
              <textarea
                rows={3}
                value={config.privacyPolicy.intro}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    privacyPolicy: {
                      ...config.privacyPolicy,
                      intro: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl bg-[#0A0B0F] border border-white/10 p-3 text-sm text-[#F4F2ED]"
              />
            </div>

            <div className="space-y-3">
              {config.privacyPolicy.sections.map((sec, index) => (
                <div
                  key={sec.id}
                  className="rounded-2xl bg-[#0A0B0F] border border-white/10 p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => {
                        const updated = [...config.privacyPolicy.sections];
                        updated[index] = { ...sec, title: e.target.value };
                        setConfig({
                          ...config,
                          privacyPolicy: {
                            ...config.privacyPolicy,
                            sections: updated,
                          },
                        });
                      }}
                      className="flex-1 min-h-[40px] rounded-xl bg-[#13151D] border border-white/10 px-3 text-sm font-semibold text-[#F4F2ED]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          privacyPolicy: {
                            ...config.privacyPolicy,
                            sections: config.privacyPolicy.sections.filter(
                              (s) => s.id !== sec.id
                            ),
                          },
                        })
                      }
                      aria-label="Remove section"
                      className="min-h-[40px] min-w-[40px] rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={sec.body}
                    onChange={(e) => {
                      const updated = [...config.privacyPolicy.sections];
                      updated[index] = { ...sec, body: e.target.value };
                      setConfig({
                        ...config,
                        privacyPolicy: {
                          ...config.privacyPolicy,
                          sections: updated,
                        },
                      });
                    }}
                    className="w-full rounded-xl bg-[#13151D] border border-white/10 p-3 text-xs leading-relaxed text-[#F4F2ED]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: GITHUB REPO LIVE SYNC */}
        {activeTab === 'github' && (
          <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 sm:p-6 space-y-4 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-[#E8C589] font-semibold">
              <Layers className="w-4 h-4" />
              <span>Direct GitHub Folder &amp; APK Live Sync</span>
            </div>
            <h2 className="text-lg font-bold text-[#F4F2ED]">
              Connect Your GitHub Repository
            </h2>
            <p className="text-xs leading-relaxed text-[#9BA1B0]">
              When connected, compressed images uploaded in Pixvid Admin are committed
              directly into <code className="text-[#E8C589]">public/data/images/</code>{' '}
              and <code className="text-[#E8C589]">public/data/app-config.json</code>{' '}
              inside your GitHub repo so every installed Pixvid Prompt APK updates live.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  GitHub Username / Owner
                </label>
                <input
                  type="text"
                  value={ghSettings.owner}
                  onChange={(e) =>
                    setGhSettings({ ...ghSettings, owner: e.target.value })
                  }
                  placeholder="your-github-username"
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  Repository Name
                </label>
                <input
                  type="text"
                  value={ghSettings.repo}
                  onChange={(e) =>
                    setGhSettings({ ...ghSettings, repo: e.target.value })
                  }
                  placeholder="pixvid-prompt"
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">Branch</label>
                <input
                  type="text"
                  value={ghSettings.branch}
                  onChange={(e) =>
                    setGhSettings({ ...ghSettings, branch: e.target.value })
                  }
                  placeholder="main"
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#9BA1B0] mb-1">
                  GitHub Personal Access Token (Contents: Read &amp; Write)
                </label>
                <input
                  type="password"
                  value={ghSettings.token}
                  onChange={(e) =>
                    setGhSettings({ ...ghSettings, token: e.target.value })
                  }
                  placeholder="github_pat_..."
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0B0F] border border-white/10 px-3 text-sm text-[#F4F2ED]"
                />
              </div>
            </div>

            {ghSettings.owner && ghSettings.repo && (
              <div className="rounded-xl bg-[#0A0B0F] border border-white/10 p-3 text-xs text-[#9BA1B0] break-all">
                <span className="block text-[#E8C589] font-semibold mb-1">
                  Live Raw Config URL for User APK:
                </span>
                <span className="font-mono-nums">
                  {`https://raw.githubusercontent.com/${ghSettings.owner}/${ghSettings.repo}/${
                    ghSettings.branch || 'main'
                  }/public/data/app-config.json`}
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  saveStoredGitHubSettings(ghSettings);
                  if (ghSettings.owner && ghSettings.repo) {
                    setConfig({
                      ...config,
                      remoteConfigUrl: `https://raw.githubusercontent.com/${ghSettings.owner.trim()}/${ghSettings.repo.trim()}/${
                        ghSettings.branch.trim() || 'main'
                      }/public/data/app-config.json`,
                    });
                  }
                  notify('GitHub repository credentials saved on Admin device.');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#E8C589] text-[#0A0B0F] text-xs font-bold"
              >
                Save GitHub Settings
              </button>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-xl bg-[#0A0B0F] border border-white/10 text-xs font-semibold text-[#F4F2ED] inline-flex items-center gap-1.5"
              >
                <span>Open User App Preview</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
