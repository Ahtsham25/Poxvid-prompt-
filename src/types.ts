export type AspectRatioType = '3:4' | '4:3' | '1:1' | '16:9' | '9:16';

export interface PromptItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  prompt: string;
  featured: boolean;
  aspectRatio: AspectRatioType;
  createdAt: string;
  modelTag?: string;
}

export interface VideoPromptItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  step1Prompt: string;
  step2Prompt?: string;
  step3Prompt?: string;
  featured: boolean;
  aspectRatio: AspectRatioType;
  createdAt: string;
  modelTag?: string;
}

export interface VideoNiche {
  id: string;
  name: string;
  subtitle: string;
  defaultTone: string;
  promptStructure: string;
}

export interface VideoConfig {
  categories: string[];
  prompts: VideoPromptItem[];
  niches: VideoNiche[];
  tones: string[];
  visualStyles: string[];
  durations: string[];
}

export interface BannerAdConfig {
  enabled: boolean;
  provider: 'custom_link' | 'admob' | 'html_embed';
  adLink: string;
  admobUnitId: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCta: string;
  bannerImageUrl: string;
}

export interface RewardedAdConfig {
  enabled: boolean;
  alternateClick: boolean;
  provider: 'custom_link' | 'admob';
  adLink: string;
  admobUnitId: string;
  rewardDurationSec: number;
  headline: string;
}

export interface InterstitialAdConfig {
  enabled: boolean;
  onBackAfterGenerate: boolean;
  onAlternateCopy: boolean;
  provider: 'custom_link' | 'admob';
  adLink: string;
  admobUnitId: string;
  headline: string;
}

export interface NativeAdConfig {
  enabled: boolean;
  provider: 'custom_link' | 'admob';
  adLink: string;
  admobUnitId: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface AdsConfig {
  masterEnabled: boolean;
  banner: BannerAdConfig;
  rewarded: RewardedAdConfig;
  interstitial: InterstitialAdConfig;
  native: NativeAdConfig;
}

export interface PrivacySection {
  id: string;
  title: string;
  body: string;
}

export interface PrivacyPolicyConfig {
  mode?: 'in_app' | 'external_url';
  externalUrl?: string;
  appName: string;
  effectiveDate: string;
  contactEmail: string;
  intro: string;
  sections: PrivacySection[];
}

export interface AppConfig {
  version: number;
  updatedAt: string;
  remoteConfigUrl?: string;
  categories: string[];
  prompts: PromptItem[];
  videoConfig: VideoConfig;
  ads: AdsConfig;
  privacyPolicy: PrivacyPolicyConfig;
}

export interface GitHubRepoSettings {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}
