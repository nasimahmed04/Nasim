import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.totocompany.tctt',
  appName: 'Toto Company TCTT',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
  },
};

export default config;
