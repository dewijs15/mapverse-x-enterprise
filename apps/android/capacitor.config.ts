import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mapverse.enterprise',
  appName: 'MAPVERSE X',
  webDir: '../../dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
