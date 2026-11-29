import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base so the built site works at username.github.io/RepoName/
  // and on a custom domain without changes.
  base: './',
  plugins: [react()],
});
