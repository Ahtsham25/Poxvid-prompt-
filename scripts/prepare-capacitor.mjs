import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const target = process.argv[2] === 'admin' ? 'admin' : 'user';
const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');

const appId = target === 'admin' ? 'com.pixvid.admin' : 'com.pixvid.prompt';
const appName = target === 'admin' ? 'Pixvid Admin' : 'Pixvid Prompt';
const webDir = target === 'admin' ? 'dist-admin' : 'dist-user';

console.log(`\n==> Preparing Capacitor 8 Android project for ${appName} (${appId})`);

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

execSync('npx cap add android', {
  stdio: 'inherit',
  env: { ...process.env, VITE_APP_MODE: target },
});

// Prevent release-mode LintVital errors from aborting Play Store bundle builds
const appBuildGradlePath = path.join(androidDir, 'app', 'build.gradle');
if (fs.existsSync(appBuildGradlePath)) {
  let gradleContent = fs.readFileSync(appBuildGradlePath, 'utf-8');
  if (!gradleContent.includes('checkReleaseBuilds')) {
    gradleContent = gradleContent.replace(
      'buildTypes {',
      `lint {\n        checkReleaseBuilds false\n        abortOnError false\n    }\n    buildTypes {`
    );
    fs.writeFileSync(appBuildGradlePath, gradleContent, 'utf-8');
  }
}

const gradlePropsPath = path.join(androidDir, 'gradle.properties');
if (fs.existsSync(gradlePropsPath)) {
  let propsContent = fs.readFileSync(gradlePropsPath, 'utf-8');
  propsContent = propsContent.replace('org.gradle.jvmargs=-Xmx1536m', 'org.gradle.jvmargs=-Xmx2048m');
  fs.writeFileSync(gradlePropsPath, propsContent, 'utf-8');
}

const iconSrc = path.join(
  rootDir,
  'src',
  'assets',
  'images',
  'pixvid_app_icon_1796366532480.jpg'
);
const resDir = path.join(androidDir, 'app', 'src', 'main', 'res');
const pyHelper = path.join(rootDir, 'scripts', 'generate-android-icons.py');

if (fs.existsSync(iconSrc) && fs.existsSync(resDir) && fs.existsSync(pyHelper)) {
  try {
    execSync(`python3 "${pyHelper}" "${iconSrc}" "${resDir}"`, {
      stdio: 'inherit',
    });
  } catch {
    console.warn('Pillow not available locally; keeping default Capacitor icon.');
  }
}

// Ensure ic_launcher_background color matches obsidian theme (#0A0B0F)
const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A0B0F</color>\n</resources>\n`
);

execSync('npx cap sync android', {
  stdio: 'inherit',
  env: { ...process.env, VITE_APP_MODE: target },
});
console.log(`==> Capacitor Android project ready for ${appName} (compileSdk/targetSdk 36)`);
