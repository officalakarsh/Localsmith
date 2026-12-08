import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/noto-sans';
import '../../src/styles/tokens.css';

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { THEME_BOOT_SCRIPT } from '../../src/state/storage-keys';
import { SITE_NAME, SITE_URL, getRouteMeta } from '../../src/seo/metadata';
import { isRtlLocaleCode } from '../../src/utils/router';
import { Providers } from '../_components/Providers';
import { resolveLocale, type LocaleParams } from '../_components/params';

// English is prerendered at build time; the other 21 locales are rendered on
// first request and then cached (ISR), which keeps builds fast.
export const dynamicParams = true;

export function generateStaticParams() {
  return [{ locale: 'en' }];
}

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const home = await getRouteMeta('/', locale);
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: home.title,
    description: home.description,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.svg', type: 'image/svg+xml' }
      ],
      apple: '/logo.png'
    }
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111111' }
  ]
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: LocaleParams;
}) {
  const locale = await resolveLocale(params);

  return (
    <html lang={locale} dir={isRtlLocaleCode(locale) ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
