import { AppConfig, GitHubRepoSettings } from '../types';
import { DEFAULT_APP_CONFIG } from '../data/defaultConfig';

const LOCAL_CACHE_KEY = 'pixvid_cached_app_config_v1';
const GITHUB_SETTINGS_KEY = 'pixvid_github_sync_settings_v1';

export function getStoredGitHubSettings(): GitHubRepoSettings {
  try {
    const raw = localStorage.getItem(GITHUB_SETTINGS_KEY);
    if (raw) return JSON.parse(raw) as GitHubRepoSettings;
  } catch {
    // ignore storage errors
  }
  return {
    owner: '',
    repo: '',
    branch: 'main',
    token: '',
  };
}

export function saveStoredGitHubSettings(settings: GitHubRepoSettings): void {
  try {
    localStorage.setItem(GITHUB_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function fetchAppConfig(): Promise<AppConfig> {
  const envRemoteUrl = import.meta.env.VITE_GITHUB_RAW_CONFIG_URL as string | undefined;

  // 1. If a remote GitHub Raw URL is configured (e.g. for standalone User APK live updates), try it first
  const cached = getCachedConfig();
  const remoteUrl = envRemoteUrl || cached?.remoteConfigUrl;
  if (remoteUrl) {
    try {
      const res = await fetch(`${remoteUrl}${remoteUrl.includes('?') ? '&' : '?'}t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as AppConfig;
        if (data && Array.isArray(data.prompts)) {
          cacheConfig(data);
          return data;
        }
      }
    } catch {
      // fall through to API / local bundled config
    }
  }

  // 2. Try Express backend API (web dev & full-stack hosting)
  try {
    const apiRes = await fetch(`/api/config?t=${Date.now()}`, { cache: 'no-store' });
    if (apiRes.ok) {
      const data = (await apiRes.json()) as AppConfig;
      if (data && Array.isArray(data.prompts)) {
        cacheConfig(data);
        return data;
      }
    }
  } catch {
    // standalone Capacitor APK will fall through to bundled /data/app-config.json
  }

  // 3. Try bundled static JSON inside APK / dist
  try {
    const staticRes = await fetch('/data/app-config.json');
    if (staticRes.ok) {
      const data = (await staticRes.json()) as AppConfig;
      if (data && Array.isArray(data.prompts)) {
        if (cached && (cached.version || 0) >= (data.version || 0)) {
          return cached;
        }
        cacheConfig(data);
        return data;
      }
    }
  } catch {
    // fallback to default
  }

  return cached || DEFAULT_APP_CONFIG;
}

export function getCachedConfig(): AppConfig | null {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (raw) return JSON.parse(raw) as AppConfig;
  } catch {
    // ignore
  }
  return null;
}

export function cacheConfig(config: AppConfig): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(config));
  } catch {
    // ignore quota errors
  }
}

export async function saveAppConfigToBackend(config: AppConfig): Promise<{ ok: boolean; config: AppConfig; via: 'api' | 'local' }> {
  const updated: AppConfig = {
    ...config,
    version: (config.version || 1) + 1,
    updatedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      const payload = (await res.json()) as { ok: boolean; config: AppConfig };
      cacheConfig(payload.config);
      return { ok: true, config: payload.config, via: 'api' };
    }
  } catch {
    // fallback to local cache if running in standalone APK without backend server
  }

  cacheConfig(updated);
  return { ok: true, config: updated, via: 'local' };
}

export async function uploadCompressedImageToBackend(
  filename: string,
  dataUrl: string
): Promise<{ imageUrl: string; repoPath: string; savedToServer: boolean }> {
  try {
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, dataUrl }),
    });
    if (res.ok) {
      const data = (await res.json()) as { imageUrl: string; repoPath: string };
      return { imageUrl: data.imageUrl, repoPath: data.repoPath, savedToServer: true };
    }
  } catch {
    // standalone Admin APK fallback
  }

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
  return {
    imageUrl: dataUrl,
    repoPath: `public/data/images/${safeName}`,
    savedToServer: false,
  };
}

async function getGitHubFileSha(
  owner: string,
  repo: string,
  filePath: string,
  branch: string,
  token: string
): Promise<string | undefined> {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
    }
  );
  if (!res.ok) return undefined;
  const data = (await res.json()) as { sha?: string };
  return data.sha;
}

async function putGitHubFile(
  owner: string,
  repo: string,
  filePath: string,
  branch: string,
  token: string,
  base64Content: string,
  message: string
): Promise<void> {
  const sha = await getGitHubFileSha(owner, repo, filePath, branch, token);
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      content: base64Content,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub upload failed (${res.status}): ${errText}`);
  }
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function pushSingleImageAndConfigToGitHub(
  settings: GitHubRepoSettings,
  config: AppConfig,
  imageToUpload?: { repoPath: string; dataUrl: string }
): Promise<{ rawConfigUrl: string; rawImageUrl?: string }> {
  const owner = settings.owner.trim();
  const repo = settings.repo.trim();
  const branch = settings.branch.trim() || 'main';
  const token = settings.token.trim();

  if (!owner || !repo || !token) {
    throw new Error('GitHub owner, repository name, and access token are required.');
  }

  let rawImageUrl: string | undefined;
  const finalConfig: AppConfig = {
    ...config,
    remoteConfigUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/public/data/app-config.json`,
    updatedAt: new Date().toISOString(),
  };

  if (imageToUpload && imageToUpload.dataUrl.startsWith('data:image/')) {
    const base64Part = imageToUpload.dataUrl.split(',')[1];
    await putGitHubFile(
      owner,
      repo,
      imageToUpload.repoPath,
      branch,
      token,
      base64Part,
      `chore(pixvid-admin): add compressed prompt image ${imageToUpload.repoPath}`
    );
    rawImageUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${imageToUpload.repoPath}`;
  }

  const configJson = JSON.stringify(finalConfig, null, 2);
  await putGitHubFile(
    owner,
    repo,
    'public/data/app-config.json',
    branch,
    token,
    utf8ToBase64(configJson),
    `chore(pixvid-admin): update app-config.json (v${finalConfig.version})`
  );

  cacheConfig(finalConfig);
  return {
    rawConfigUrl: finalConfig.remoteConfigUrl!,
    rawImageUrl,
  };
}
