// Server-side SEO helpers (no React). Ports the titles/descriptions/canonical/
// hreflang logic of the old scripts/prerender-shells.mjs to Next.js Metadata.
import type { Metadata } from 'next';
import type { LocaleCode } from '../types/tool';
import { getToolMeta, loadLocaleBundle, titleCaseSlug, translate } from '../i18n/core';
import { ALL_LOCALE_CODES, buildRoutePath } from '../utils/router';

export const SITE_NAME = 'Localsmith';

/** Public origin used for canonical URLs, hreflang, sitemap and Open Graph. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL || // set by Netlify at build time
  'https://jellykitsite.github.io'
).replace(/\/+$/, '');

const DEFAULT_HOME_TITLE = 'Localsmith — 548+ Free Offline Browser Tools';
const DEFAULT_HOME_DESCRIPTION =
  'Images, PDFs, data, code, files, and LaTeX processed 100% locally in your browser. Zero uploads, zero tracking.';

/** Translation with an English fallback when the key is missing (translate returns the key). */
function tr(locale: LocaleCode, key: string, fallback: string): string {
  const value = translate(locale, key);
  return value === key ? fallback : value;
}

export interface RouteMeta {
  title: string;
  description: string;
}

/** Title + description for a canonical (locale-free) path, in the given locale. */
export async function getRouteMeta(canonicalPath: string, locale: LocaleCode): Promise<RouteMeta> {
  await loadLocaleBundle(locale);

  if (canonicalPath === '/') {
    return {
      title: tr(locale, 'meta.homeTitle', DEFAULT_HOME_TITLE),
      description: tr(locale, 'meta.homeDescription', DEFAULT_HOME_DESCRIPTION)
    };
  }

  if (canonicalPath.startsWith('/tools/')) {
    const slug = canonicalPath.slice('/tools/'.length).replace(/\/$/, '');
    const { name, shortDesc } = getToolMeta(slug, locale);
    return { title: `${name} — ${SITE_NAME}`, description: shortDesc };
  }

  const pageKey = canonicalPath.replace(/^\/|\/$/g, '');
  const categoryName = translate(locale, `categories.${pageKey}.name`);
  const navName = translate(locale, `nav.${pageKey}`);
  const label =
    categoryName !== `categories.${pageKey}.name`
      ? categoryName
      : navName !== `nav.${pageKey}`
        ? navName
        : titleCaseSlug(pageKey);
  return {
    title: `${label} — ${SITE_NAME}`,
    description: `${label} on ${SITE_NAME} — 548+ private, 100% offline browser tools.`
  };
}

/** hreflang map for every supported locale plus x-default (English, unprefixed). */
export function languageAlternates(canonicalPath: string): Record<string, string> {
  const languages: Record<string, string> = { 'x-default': buildRoutePath(canonicalPath, 'en') };
  for (const locale of ALL_LOCALE_CODES) {
    languages[locale] = buildRoutePath(canonicalPath, locale);
  }
  return languages;
}

/** Full Metadata for a page: title, description, canonical, hreflang and Open Graph. */
export async function buildPageMetadata(
  canonicalPath: string,
  locale: LocaleCode,
  overrides: Partial<RouteMeta> = {}
): Promise<Metadata> {
  const meta = { ...(await getRouteMeta(canonicalPath, locale)), ...overrides };
  const url = buildRoutePath(canonicalPath, locale);
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: url,
      languages: languageAlternates(canonicalPath)
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: meta.title,
      description: meta.description,
      url,
      locale,
      images: ['/og.png']
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: ['/og.png']
    }
  };
}
