import type { Metadata } from 'next';
import { buildPageMetadata } from '../../../src/seo/metadata';
import { RecentPage } from '../../_components/views';
import { resolveLocale, type LocaleParams } from '../../_components/params';

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return buildPageMetadata('/recent/', await resolveLocale(params));
}

export default function Page() {
  return <RecentPage />;
}
