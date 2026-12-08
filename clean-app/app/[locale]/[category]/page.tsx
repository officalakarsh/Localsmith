import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CategoryId } from '../../../src/types/tool';
import { buildPageMetadata } from '../../../src/seo/metadata';
import { CATEGORY_IDS } from '../../../src/utils/router';
import { CategoryPage } from '../../_components/views';
import { resolveLocale } from '../../_components/params';

type Params = Promise<{ locale: string; category: string }>;

function isCategory(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return CATEGORY_IDS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  return buildPageMetadata(`/${category}/`, await resolveLocale(params));
}

export default async function Page({ params }: { params: Params }) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  return <CategoryPage category={category} />;
}
