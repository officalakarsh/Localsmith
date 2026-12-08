import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_NAME, SITE_URL, buildPageMetadata, getRouteMeta } from '../../../../src/seo/metadata';
import { getAllToolSlugs, getCatalogEntry } from '../../../../src/tools/catalog';
import { buildRoutePath } from '../../../../src/utils/router';
import { ToolPage } from '../../../_components/views';
import { resolveLocale } from '../../../_components/params';

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return getAllToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (!getCatalogEntry(slug)) return {};
  return buildPageMetadata(`/tools/${slug}/`, await resolveLocale(params));
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const tool = getCatalogEntry(slug);
  if (!tool) notFound();

  const { title, description } = await getRouteMeta(`/tools/${slug}/`, locale);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: title.replace(` — ${SITE_NAME}`, ''),
    description,
    url: `${SITE_URL}${buildRoutePath(`/tools/${slug}/`, locale)}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (runs in the browser)',
    browserRequirements: 'Requires JavaScript',
    inLanguage: locale,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ToolPage slug={slug} />
    </>
  );
}
