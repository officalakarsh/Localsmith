import type { MetadataRoute } from 'next';
import { SITE_URL, languageAlternates } from '../src/seo/metadata';
import { getAllToolSlugs } from '../src/tools/catalog';
import { CATEGORY_IDS, STATIC_PAGE_KINDS } from '../src/utils/router';

// One entry per page (English URL) with hreflang alternates for all 22 locales.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    ...CATEGORY_IDS.map((c) => `/${c}/`),
    ...STATIC_PAGE_KINDS.map((p) => `/${p}/`),
    ...getAllToolSlugs()
      .map((slug) => `/tools/${slug}/`)
      .sort()
  ];

  const absolute = (path: string) => `${SITE_URL}${path}`;

  return paths.map((path) => ({
    url: absolute(path),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path.startsWith('/tools/') ? 0.7 : 0.8,
    alternates: {
      languages: Object.fromEntries(
        Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, absolute(href)])
      )
    }
  }));
}
