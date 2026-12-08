# ToolBox

An independent browser toolbox inspired by [Abhinav Jha’s Jellykit](https://jellykit.site/). ToolBox is unaffiliated with jellykit.site.

**548+ free, offline, privacy-first browser tools** — images, PDFs, data, code, files, audio/video, security, and LaTeX processed 100% locally inside your browser tab. Zero uploads, zero tracking, zero server costs.

- **Web App**: [https://jellykitsite.github.io/](https://jellykitsite.github.io/)
- **Chrome Extension ID**: `aecifbkdefokfejliledmnckbjghbmpg`
- **Author**: Vibe Coded By Vishal Arora ([`@arorabuilds`](https://x.com/arorabuilds)) · `wickedcroc@gmail.com`
- **License**: [MIT](./LICENSE)

Dont buy me a coffee instead [follow me on X](https://x.com/arorabuilds)

---

## Highlights

- **548+ Local Tools across 12 Categories**:
  - **Images**: Format conversion (PNG, JPG, WebP, AVIF, BMP, ICO, GIF), compression, cropping, filters, redaction, EXIF removal, and device/window mockups.
  - **PDF**: Merge, split, organize, crop, flatten, compress, redact (rasterized at 200+ DPI), sign, annotate, watermark, password-protect/unlock, and DOCX/HTML/Markdown/PPTX/Images to PDF.
  - **Data**: JSON/CSV/TSV studio workbenches, schema validation, diffs, charts, SQL conversion, and descriptive statistics.
  - **Developer**: Encoders/decoders, formatters/minifiers, regex tester & library, JWT inspector/generator, IPv4/IPv6 CIDR calculators, cURL/Fetch/Axios/HTTPie generators, and sandboxed playgrounds.
  - **Text**: Word/character/sentence counters, extractors, diffs, Markdown editor/preview with KaTeX, and an offline **LaTeX Editor** powered by BusyTeX WebAssembly (`@siglum/engine`).
  - **Design**: Color converters (Hex, RGB, HSL, OKLCH, CMYK), WCAG contrast checker, color-blindness simulator, CSS & SVG generators, and local font inspector.
  - **Files**: ZIP archive browser/creator/toolkit, windowed hex viewer, magic-byte file detector, duplicate finder, and batch renamer.
  - **Utilities**: Unit converters, scientific calculators, finance/mortgage/loan/SIP/EMI calculators, timers, QR codes, and barcodes.
  - **Media**: Client-side Web Audio DSP (pitch, tempo, trim, normalize, spectrogram, DTMF, noise/tone synths) and Canvas/MediaRecorder video tools.
  - **Business**: Invoices, proforma invoices, purchase orders, quotes, receipts, expense reports, and margin/ROI/ROAS calculators.
  - **Security**: AES-256-GCM file & text encryption (`PBKDF2-SHA256`), Web Crypto RSA/ECDSA/Ed25519/SSH key generators, TOTP 2FA, password generators, and PII redactor.
  - **Social**: Platform-sized graphic makers (X, Instagram, LinkedIn, YouTube, OG), caption/hashtag formatters, and thread splitters.
- **22 Locales with Automatic RTL**:
  - Supports English (`en`) plus 21 localized languages (`zh`, `ja`, `es`, `fr`, `de`, `hi`, `pt`, `ru`, `te`, `ta`, `pl`, `nl`, `kn`, `vi`, `id`, `ur`, `bho`, `mai`, `ko`, `bn`, `ar`), including automatic right-to-left (`dir="rtl"`) mirroring for Arabic (`ar`) and Urdu (`ur`).
- **Dual Target (Web + Chrome MV3 Extension)**:
  - Built from a single clean-room codebase in `clean-app/`: the website is a **Next.js (App Router)** app, the Chrome extension is built from the same components with **Vite**.
  - Zero external CDNs and zero uploads on both targets; the extension additionally ships zero inline `<script>` tags, zero `blob:` workers, and zero extension permissions in `manifest.json`.

---

## Architecture (`clean-app/`)

```text
clean-app/
├── app/                     # Next.js App Router (website)
│   ├── [locale]/            # layout (html lang/dir, providers, app chrome), home, categories,
│   │                        # tools/[slug], static pages, not-found — English URLs are unprefixed
│   ├── _components/         # Client providers + client boundary for shared page views
│   ├── sitemap.ts           # sitemap.xml with hreflang alternates for all 22 locales
│   └── robots.ts
├── next.config.ts           # trailing slashes, /en ↔ unprefixed rewrites/redirects, aliases
├── vite.config.ts           # Chrome extension build only (entry: src/ext/main.tsx)
├── ext/                     # Chrome Manifest V3 manifest.json & background service worker
├── public/                  # Static icons, sw.js, sandboxed playground.html, staged pdfjs/ & tex/
├── scripts/
│   ├── generate-registries.mjs  # Indexes tool batches & tool metadata (+ server-safe tool catalog)
│   ├── patch-siglum.mjs         # postinstall patch for @siglum/engine (MV3 CSP + Content-Encoding)
│   ├── stage-pdfjs-assets.mjs   # Copies PDF.js worker & CMaps into public/pdfjs/
│   ├── stage-tex-assets.mjs     # Stages BusyTeX WASM & TeX Live bundles into public/tex/
│   ├── generate-i18n-check.mjs  # Verifies 100% key, placeholder & brand parity across all 22 locales
│   ├── check-progress.mjs       # Validates 548-tool catalog integrity against specs/routes.json
│   └── build-ext-zip.mjs        # Validates MV3 CSP invariants and packages jellykit-site-ext.zip
├── specs/                   # Canonical route list (routes.json), locale codes (locales.json) & progress
├── src/
│   ├── components/          # Shared layout, page views, command palette, universal file router, UI
│   ├── engines/             # Pure client-side processing & WASM engines
│   ├── ext/                 # Extension entry + hash router (Vite)
│   ├── i18n/                # core.ts (server-safe translate), React hooks & 22 locale dictionaries
│   ├── navigation/          # Framework-agnostic links/navigation (next/link on web, hash in ext)
│   ├── seo/                 # Metadata: titles, canonical URLs, hreflang, Open Graph
│   ├── shell/               # Persistent app chrome (shortcuts, drag & drop, dialogs)
│   ├── state/               # Local-only preferences, favorites, and recents state
│   ├── tools/               # Lazy-loaded category tool batches across all 12 categories
│   └── utils/               # Router, magic-byte file detection, storage helpers
└── tests/                   # Vitest unit tests & Playwright offline E2E suites
```

---

## Local Development & Build Commands

Run all commands from inside `clean-app/`:

```bash
cd clean-app
npm ci
```

### Verify Catalog & Locales

```bash
# Verify 548-tool catalog integrity and route parity
npm run check:progress

# Verify 100% key, placeholder, and brand parity across all 22 locales
npm run check:i18n
```

### Build & Run the Website (Next.js)

Generates the tool indexes, stages PDF.js and BusyTeX WASM assets, and builds the Next.js app into `clean-app/.next/`. English pages are prerendered at build time; the other 21 locales are rendered on first request and cached. Deploy to any Next.js host (the repo's `netlify.toml` targets Netlify):

```bash
npm run build
npm start          # serve the production build on http://localhost:3000
```

### Package Chrome MV3 Extension

Stages assets, builds the Vite extension bundle into `clean-app/dist-ext/`, verifies MV3 CSP invariants, and packages `clean-app/jellykit-site-ext.zip`:

```bash
npm run package:ext
```

### Development & Tests

```bash
# Start the Next.js dev server (website)
npm run dev

# Start the Vite dev server (extension UI)
npm run dev:ext

# Run unit tests (Vitest)
npm run test:unit

# Run offline browser E2E tests (Playwright)
npm run test:e2e
```

---

## Privacy & Offline Execution

All file inspection, conversion, encryption, rendering, and compilation run locally in the browser tab using Web APIs and bundled WebAssembly. Only optional UI preferences (`jk_theme`, `jk_locale`, `jk_sidebar_collapsed`, `jk_support_dismissed`), local quick-access lists (`jk_favorites`, `jk_recents`), and optional IndexedDB storage (`jellykit-local-db`) are kept on your device.
