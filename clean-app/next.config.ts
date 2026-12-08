import path from 'node:path';
import type { NextConfig } from 'next';
import { ALL_LOCALE_CODES } from './src/utils/router';

// English pages have no locale prefix in public URLs (/tools/x/), but live under
// app/[locale] internally. Anything that does not start with a locale (or Next's
// own /_next paths) is rewritten to /en/...; /en/... itself redirects back.
const LOCALE_OR_INTERNAL = [...ALL_LOCALE_CODES, '_next', '__next'].join('|');

const BLAKE3_SHIM = './src/utils/blake3-shim.ts';

const nextConfig: NextConfig = {
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BUILD_TARGET: 'web',
    NEXT_PUBLIC_BASE_URL: '/'
  },
  turbopack: {
    // Pin the workspace root to this app (ignore stray lockfiles in parent folders)
    root: path.resolve(),
    resolveAlias: {
      'blake3-wasm/browser.js': BLAKE3_SHIM
    }
  },
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      'blake3-wasm/browser.js': path.resolve(process.cwd(), BLAKE3_SHIM)
    };
    return config;
  },
  async redirects() {
    return [
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/:path+', destination: '/:path+/', permanent: true }
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      // afterFiles: public files (sw.js, /pdfjs, /tex, icons) and static routes
      // such as /sitemap.xml are matched first.
      afterFiles: [
        { source: '/', destination: '/en/' },
        { source: `/:path((?!(?:${LOCALE_OR_INTERNAL})(?:/|$)).+)`, destination: '/en/:path' }
      ],
      fallback: []
    };
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache' },
          { key: 'Service-Worker-Allowed', value: '/' }
        ]
      }
    ];
  }
};

export default nextConfig;
