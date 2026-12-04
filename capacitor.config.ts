import type { CapacitorConfig } from '@capacitor/cli';

const mode = process.env.VITE_APP_MODE === 'admin' ? 'admin' : 'user';

const config: CapacitorConfig = {
  appId: mode === 'admin' ? 'com.pixvid.admin' : 'com.pixvid.prompt',
  appName: mode === 'admin' ? 'Pixvid Admin' : 'Pixvid Prompt',
  webDir: mode === 'admin' ? 'dist-admin' : 'dist-user',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0A0B0F',
    allowMixedContent: true,
  },
};

export default config;
