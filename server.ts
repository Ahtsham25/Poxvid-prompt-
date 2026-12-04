import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'public', 'data');
const IMAGES_DIR = path.join(DATA_DIR, 'images');
const CONFIG_PATH = path.join(DATA_DIR, 'app-config.json');

function ensureStorageDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

ensureStorageDirs();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'pixvid-prompt-server' });
  });

  app.get('/api/config', (_req, res) => {
    try {
      ensureStorageDirs();
      if (fs.existsSync(CONFIG_PATH)) {
        const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
        res.setHeader('Cache-Control', 'no-store');
        return res.json(JSON.parse(raw));
      }
      return res.status(404).json({ error: 'Config file not found' });
    } catch (err) {
      console.error('Failed to read config:', err);
      return res.status(500).json({ error: 'Failed to read configuration' });
    }
  });

  app.put('/api/config', (req, res) => {
    try {
      ensureStorageDirs();
      const nextConfig = req.body;
      if (!nextConfig || !Array.isArray(nextConfig.prompts) || !nextConfig.ads || !nextConfig.privacyPolicy) {
        return res.status(400).json({ error: 'Invalid configuration payload' });
      }
      nextConfig.updatedAt = new Date().toISOString();
      nextConfig.version = (Number(nextConfig.version) || 1) + 1;
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(nextConfig, null, 2), 'utf-8');
      return res.json({ ok: true, config: nextConfig });
    } catch (err) {
      console.error('Failed to save config:', err);
      return res.status(500).json({ error: 'Failed to persist configuration' });
    }
  });

  app.post('/api/upload-image', (req, res) => {
    try {
      ensureStorageDirs();
      const { filename, dataUrl } = req.body as { filename?: string; dataUrl?: string };
      if (!filename || !dataUrl || !dataUrl.startsWith('data:image/')) {
        return res.status(400).json({ error: 'Invalid image payload' });
      }
      const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!matches) {
        return res.status(400).json({ error: 'Malformed base64 image data' });
      }
      const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1].replace(/[^a-z0-9]/gi, '').toLowerCase();
      const baseName = path
        .basename(filename, path.extname(filename))
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .toLowerCase()
        .slice(0, 48);
      const finalName = `${baseName || 'prompt'}_${Date.now()}.${ext || 'webp'}`;
      const outPath = path.join(IMAGES_DIR, finalName);
      fs.writeFileSync(outPath, Buffer.from(matches[2], 'base64'));
      return res.json({
        ok: true,
        filename: finalName,
        imageUrl: `/data/images/${finalName}`,
        repoPath: `public/data/images/${finalName}`
      });
    } catch (err) {
      console.error('Image upload error:', err);
      return res.status(500).json({ error: 'Failed to save compressed image' });
    }
  });

  // Serve public/data explicitly so newly uploaded images resolve in dev & prod
  app.use('/data', express.static(DATA_DIR));

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pixvid Prompt server listening on http://localhost:${PORT}`);
  });
}

startServer();
