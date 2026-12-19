import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { SITE_URL = '' } = loadEnv(mode, '.', 'SITE_URL');
  const siteUrl = SITE_URL.replace(/\/$/, '');
  if (siteUrl && !/^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?$/.test(siteUrl)) {
    throw new Error('SITE_URL must be an HTTP(S) origin without a path');
  }

  return {
    envPrefix: ['VITE_', 'MAPBOX_'],
    define: { 'import.meta.env.SITE_URL': JSON.stringify(siteUrl) },
    plugins: [react()],
  };
});
