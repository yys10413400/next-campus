import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' 로 두면 Cloudflare Pages·GitHub Pages 등 어떤 하위 경로에 올려도 동작한다.
// Phaser는 캠퍼스 화면에서 동적 import 되므로 자동으로 별도 파일로 나뉜다.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 2000 },
});
