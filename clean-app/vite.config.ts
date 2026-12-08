import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Vite now only builds the Chrome extension; the website is built by Next.js.
const buildTarget = 'ext' as const;

function cleanOutDirPlugin(): Plugin {
  return {
    name: 'jellykit-clean-outdir',
    buildStart() {
      const outDir = path.resolve(__dirname, 'dist-ext');
      if (fs.existsSync(outDir)) {
        const staleDir = `${outDir}.old-${Date.now()}`;
        fs.renameSync(outDir, staleDir);
        try {
          fs.rmSync(staleDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 });
        } catch {
          // Best-effort cleanup if Finder holds .DS_Store transiently
        }
      }
    }
  };
}

function copyExtFilesPlugin(): Plugin {
  return {
    name: 'jellykit-copy-ext-files',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist-ext');
      const extDir = path.resolve(__dirname, 'ext');
      fs.mkdirSync(outDir, { recursive: true });
      fs.copyFileSync(path.join(extDir, 'manifest.json'), path.join(outDir, 'manifest.json'));
      fs.copyFileSync(path.join(extDir, 'background.js'), path.join(outDir, 'background.js'));
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [cleanOutDirPlugin(), react(), tailwindcss(), copyExtFilesPlugin()],
  // Tailwind runs through @tailwindcss/vite here; ignore postcss.config.mjs (Next.js only).
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: {
      'blake3-wasm/browser.js': path.resolve(__dirname, 'src/utils/blake3-shim.ts')
    }
  },
  define: {
    'process.env.NEXT_PUBLIC_BUILD_TARGET': JSON.stringify(buildTarget),
    'process.env.NEXT_PUBLIC_BASE_URL': JSON.stringify('./')
  },
  build: {
    outDir: 'dist-ext',
    emptyOutDir: false,
    target: 'es2022'
  }
});
