// Build-time constants shared by the Next.js (web) and Vite (extension) builds.
// Next.js inlines NEXT_PUBLIC_* at build; vite.config.ts `define`s the same keys.
export const BUILD_TARGET: 'web' | 'ext' =
  process.env.NEXT_PUBLIC_BUILD_TARGET === 'ext' ? 'ext' : 'web';

export const BASE_URL: string = process.env.NEXT_PUBLIC_BASE_URL || '/';

export const IS_PRODUCTION: boolean = process.env.NODE_ENV === 'production';
