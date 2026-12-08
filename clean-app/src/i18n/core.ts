// React-free i18n core. Safe to import from Next.js server components,
// route handlers, generateMetadata, the Vite extension build and unit tests.
import enDict from './locales/en.json';
import type { LocaleCode } from '../types/tool';
import { ENGLISH_TOOL_META_BATCHES } from './tool-meta.generated';
import { isRtlLocaleCode, isValidLocale } from '../utils/router';

export interface LocaleInfo {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LOCALES: readonly LocaleInfo[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', dir: 'ltr' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', dir: 'ltr' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', dir: 'ltr' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl' },
  { code: 'bho', nativeName: 'भोजपुरी', englishName: 'Bhojpuri', dir: 'ltr' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' }
] as const;

export type LocaleDict = typeof enDict & {
  tools: Record<string, { name: string; shortDesc?: string }>;
};

type LocaleModule = { default: Partial<LocaleDict> };

// Static per-locale code-split importers (each locale is its own chunk).
const LOCALE_IMPORTERS: Record<Exclude<LocaleCode, 'en'>, () => Promise<LocaleModule>> = {
  zh: () => import('./locales/zh.json') as Promise<LocaleModule>,
  ja: () => import('./locales/ja.json') as Promise<LocaleModule>,
  es: () => import('./locales/es.json') as Promise<LocaleModule>,
  fr: () => import('./locales/fr.json') as Promise<LocaleModule>,
  de: () => import('./locales/de.json') as Promise<LocaleModule>,
  hi: () => import('./locales/hi.json') as Promise<LocaleModule>,
  pt: () => import('./locales/pt.json') as Promise<LocaleModule>,
  ru: () => import('./locales/ru.json') as Promise<LocaleModule>,
  te: () => import('./locales/te.json') as Promise<LocaleModule>,
  ta: () => import('./locales/ta.json') as Promise<LocaleModule>,
  pl: () => import('./locales/pl.json') as Promise<LocaleModule>,
  nl: () => import('./locales/nl.json') as Promise<LocaleModule>,
  kn: () => import('./locales/kn.json') as Promise<LocaleModule>,
  vi: () => import('./locales/vi.json') as Promise<LocaleModule>,
  id: () => import('./locales/id.json') as Promise<LocaleModule>,
  ur: () => import('./locales/ur.json') as Promise<LocaleModule>,
  bho: () => import('./locales/bho.json') as Promise<LocaleModule>,
  mai: () => import('./locales/mai.json') as Promise<LocaleModule>,
  ko: () => import('./locales/ko.json') as Promise<LocaleModule>,
  bn: () => import('./locales/bn.json') as Promise<LocaleModule>,
  ar: () => import('./locales/ar.json') as Promise<LocaleModule>
};

const loadedLocales = new Map<LocaleCode, Partial<LocaleDict>>([['en', enDict as LocaleDict]]);
const pendingLoads = new Map<LocaleCode, Promise<void>>();

const mergedEnglishTools: Record<string, { name: string; shortDesc?: string }> = {
  ...((enDict as LocaleDict).tools || {})
};
for (const batch of ENGLISH_TOOL_META_BATCHES) {
  Object.assign(mergedEnglishTools, batch);
}

export function isLocaleBundleLoaded(locale: LocaleCode): boolean {
  return loadedLocales.has(locale);
}

/**
 * Loads a locale dictionary once. Returns the same promise for concurrent callers,
 * so it can be passed to React's `use()` without re-suspending forever.
 */
export function loadLocaleBundle(locale: LocaleCode): Promise<void> {
  if (loadedLocales.has(locale)) return Promise.resolve();
  const existing = pendingLoads.get(locale);
  if (existing) return existing;
  const importer = locale === 'en' ? undefined : LOCALE_IMPORTERS[locale];
  if (!importer) return Promise.resolve();
  const promise = importer()
    .then((mod) => {
      if (mod?.default) loadedLocales.set(locale, mod.default);
    })
    .catch(() => {
      // Fall back to English silently; mark as loaded so callers never retry forever
      loadedLocales.set(locale, {});
    })
    .finally(() => {
      pendingLoads.delete(locale);
    });
  pendingLoads.set(locale, promise);
  return promise;
}

export function getLocale(): LocaleCode {
  if (typeof document !== 'undefined' && isValidLocale(document.documentElement.lang)) {
    return document.documentElement.lang;
  }
  return 'en';
}

export function isRtlLocale(locale?: LocaleCode): boolean {
  return isRtlLocaleCode(locale ?? getLocale());
}

export function titleCaseSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => {
      if (/^(pdf|csv|tsv|json|yaml|xml|html|css|js|sql|svg|png|jpg|webp|avif|gif|ico|bmp|url|jwt|ip|ipv6|cidr|utm|http|api|totp|rsa|ssh|qr|ean|upc|dpi|bmi|roi|roas|cpc|cpm|ctr|emi|cagr|sip|vat|exif|mp3|wav)$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function getNested(obj: unknown, keyPath: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = keyPath.split('.');
  let curr: unknown = obj;
  for (const part of parts) {
    if (!curr || typeof curr !== 'object' || !(part in curr)) return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return curr;
}

export function translate(
  locale: LocaleCode,
  key: string,
  vars?: Record<string, string | number>
): string {
  const activeDict = loadedLocales.get(locale);
  const raw = getNested(activeDict, key) ?? getNested(enDict, key) ?? key;

  if (typeof raw !== 'string') return key;
  if (!vars) return raw;

  return raw.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

export function getToolMeta(
  slug: string,
  locale: LocaleCode = getLocale()
): { name: string; shortDesc: string } {
  const activeDict = loadedLocales.get(locale) as LocaleDict | undefined;
  const localizedEntry = locale === 'en' ? undefined : activeDict?.tools?.[slug];
  const fallbackEntry = mergedEnglishTools[slug];
  const name = localizedEntry?.name || fallbackEntry?.name || titleCaseSlug(slug);
  const shortDesc =
    localizedEntry?.shortDesc ||
    fallbackEntry?.shortDesc ||
    `Run ${name} locally in your browser with zero uploads.`;
  return { name, shortDesc };
}
