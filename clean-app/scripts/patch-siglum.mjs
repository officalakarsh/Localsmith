// Patches @siglum/engine in node_modules (runs on `postinstall`). Bundler-agnostic
// replacement for the old Vite-only transform plugin, so Next.js and Vite builds
// both get the same code:
//  1. compiler.js: drop the blob:/import.meta.url worker fallback (MV3 CSP safe;
//     we always pass an explicit workerUrl).
//  2. bundles.js: treat both br and gzip Content-Encoding as already-decoded.
// Idempotent: re-running on patched files is a no-op.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const engineSrc = path.resolve(__dirname, '..', 'node_modules', '@siglum', 'engine', 'src');

const PATCHES = [
  {
    file: 'compiler.js',
    pattern:
      /if\s*\(\s*!workerUrl\s*\)\s*\{[\s\S]*?new URL\(\s*['"]\.\/worker\.js['"]\s*,\s*import\.meta\.url\s*\)[\s\S]*?URL\.createObjectURL\([^)]*\)\s*;?\s*\}/,
    replacement:
      "if (!workerUrl) { throw new Error('workerUrl is required for offline MV3 CSP compliance'); }",
    marker: 'workerUrl is required for offline MV3 CSP compliance'
  },
  {
    file: 'bundles.js',
    pattern:
      /const contentEncoding = response\.headers\.get\('Content-Encoding'\);\s*const format = contentEncoding === 'br' \? 'none' : 'gzip';/,
    replacement:
      "const contentEncoding = (response.headers.get('Content-Encoding') || '').trim().toLowerCase();\n        const format = (contentEncoding === 'br' || contentEncoding === 'gzip') ? 'none' : 'gzip';",
    marker: "(contentEncoding === 'br' || contentEncoding === 'gzip')"
  }
];

if (!fs.existsSync(engineSrc)) {
  console.log('[patch-siglum] @siglum/engine not installed; skipping.');
  process.exit(0);
}

for (const { file, pattern, replacement, marker } of PATCHES) {
  const target = path.join(engineSrc, file);
  if (!fs.existsSync(target)) {
    console.warn(`[patch-siglum] ${file} not found; skipping.`);
    continue;
  }
  const code = fs.readFileSync(target, 'utf8');
  if (code.includes(marker)) {
    console.log(`[patch-siglum] ${file} already patched.`);
    continue;
  }
  if (!pattern.test(code)) {
    console.warn(`[patch-siglum] ${file}: expected code not found (engine version changed?); left as-is.`);
    continue;
  }
  fs.writeFileSync(target, code.replace(pattern, replacement), 'utf8');
  console.log(`[patch-siglum] patched ${file}.`);
}
