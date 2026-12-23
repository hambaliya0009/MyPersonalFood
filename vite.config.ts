import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The whole app builds into one index.html, so it can be hosted anywhere static.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
});
