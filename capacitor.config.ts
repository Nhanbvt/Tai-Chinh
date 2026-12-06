import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chitieu.app',
  appName: 'Chi Tiêu',
  webDir: 'dist',
  android: { allowMixedContent: false },
};

export default config;
