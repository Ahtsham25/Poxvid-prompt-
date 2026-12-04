import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const target = process.argv[2] === 'admin' ? 'admin' : 'user';
const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');

const appId = target === 'admin' ? 'com.pixvid.admin' : 'com.pixvid.prompt';
const appName = target === 'admin' ? 'Pixvid Admin' : 'Pixvid Prompt';
const webDir = target === 'admin' ? 'dist-admin' : 'dist-user';

console.log(`\n==> Preparing Capacitor Android project for ${appName} (${appId})`);

if (fs.existsSync(androidDir)) {
  fs.rmSync(androidDir, { recursive: true, force: true });
}

const capJson = {
  appId,
  appName,
  webDir,
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0A0B0F',
    allowMixedContent: true,
  },
};

fs.writeFileSync(
  path.join(rootDir, 'capacitor.config.json'),
  JSON.stringify(capJson, null, 2)
);

execSync('npx cap add android', { stdio: 'inherit', env: { ...process.env, VITE_APP_MODE: target } });

// Patch Android launcher icons & splash screen using generated icon if python3/Pillow or convert exists
const iconSrc = path.join(rootDir, 'src', 'assets', 'images', 'pixvid_app_icon_1796366532480.jpg');
const resDir = path.join(androidDir, 'app', 'src', 'main', 'res');

if (fs.existsSync(iconSrc) && fs.existsSync(resDir)) {
  const iconTargets = [
    ['mipmap-mdpi', 48],
    ['mipmap-hdpi', 72],
    ['mipmap-xhdpi', 96],
    ['mipmap-xxhdpi', 144],
    ['mipmap-xxxhdpi', 192],
  ];

  const pyScript = `
import os, sys
from PIL import Image
src = sys.argv[1]
res_dir = sys.argv[2]
img = Image.open(src).convert("RGBA")
sizes = [("mipmap-mdpi", 48), ("mipmap-hdpi", 72), ("mipmap-xhdpi", 96), ("mipmap-xxhdpi", 144), ("mipmap-xxxhdpi", 192)]
for folder, sz in sizes:
    out_dir = os.path.join(res_dir, folder)
    os.makedirs(out_dir, exist_ok=True)
    resized = img.resize((sz, sz), Image.LANCZOS)
    resized.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")
    resized.save(os.path.join(out_dir, "ic_launcher_round.png"), "PNG")
    fg = img.resize((int(sz * 1.5), int(sz * 1.5)), Image.LANCZOS)
    fg.save(os.path.join(out_dir, "ic_launcher_foreground.png"), "PNG")

# Splash screen
bg = Image.new("RGBA", (1080, 1920), (10, 11, 15, 255))
logo = img.resize((360, 360), Image.LANCZOS)
bg.paste(logo, ((1080 - 360) // 2, (1920 - 360) // 2), logo)
drawable_dir = os.path.join(res_dir, "drawable")
os.makedirs(drawable_dir, exist_ok=True)
bg.save(os.path.join(drawable_dir, "splash.png"), "PNG")
print("Generated launcher icons and splash screen PNGs cleanly.")
`;

  try {
    execSync(`python3 -c ${JSON.stringify(pyScript)} ${JSON.stringify(iconSrc)} ${JSON.stringify(resDir)}`, {
      stdio: 'inherit',
    });
  } catch {
    console.warn('Pillow not available; keeping default Capacitor icon or using raw copy.');
    for (const [folder] of iconTargets) {
      const targetDir = path.join(resDir, folder);
      if (fs.existsSync(targetDir)) {
        // leave default PNGs intact if Pillow isn't installed locally
      }
    }
  }
}

// Ensure ic_launcher_background color matches obsidian theme
const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
const bgXmlPath = path.join(valuesDir, 'ic_launcher_background.xml');
fs.writeFileSync(
  bgXmlPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A0B0F</color>\n</resources>\n`
);

execSync('npx cap sync android', { stdio: 'inherit', env: { ...process.env, VITE_APP_MODE: target } });
console.log(`==> Capacitor Android project ready for ${appName}`);
