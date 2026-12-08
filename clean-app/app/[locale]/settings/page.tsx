import type { Metadata } from 'next';
import { buildPageMetadata } from '../../../src/seo/metadata';
import { SettingsPage } from '../../_components/views';
import { resolveLocale, type LocaleParams } from '../../_components/params';

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return buildPageMetadata('/settings/', await resolveLocale(params));
}

export default function Page() {
  return <SettingsPage />;
}
