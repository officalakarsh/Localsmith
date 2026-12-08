import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import type { LocaleCode } from '../types/tool';
import { LocaleProvider, getToolMeta, translate } from '../i18n';
import {
  NavigationProvider,
  defaultHrefFor,
  type LinkComponentProps,
  type NavigationValue
} from '../navigation';
import { getSavedLocale } from '../state/preferences';
import { buildRoutePath, parseRoutePath } from '../utils/router';
import { AppChrome } from '../shell/AppChrome';
import { CareerSponsorsPage } from '../components/pages/CareerSponsorsPage';
import { CategoryPage } from '../components/pages/CategoryPage';
import { ContactPage } from '../components/pages/ContactPage';
import { FavoritesPage } from '../components/pages/FavoritesPage';
import { HomePage } from '../components/pages/HomePage';
import { NotFoundPage } from '../components/pages/NotFoundPage';
import { PrivacyPage } from '../components/pages/PrivacyPage';
import { RecentPage } from '../components/pages/RecentPage';
import { SettingsPage } from '../components/pages/SettingsPage';
import { ToolPage } from '../components/pages/ToolPage';

/**
 * Chrome-extension entry (built with Vite). Extension pages are served from a
 * single HTML file, so routing lives in the URL hash: #/tools/<slug>/.
 */
function readHashPath(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash.startsWith('/') ? hash : `/${hash}`;
}

const HashLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(function HashLink(
  { href, ...rest },
  ref
) {
  return <a ref={ref} href={`#${href}`} {...rest} />;
});

function RouteView({ route }: { route: NavigationValue['route'] }) {
  switch (route.kind) {
    case 'home':
      return <HomePage />;
    case 'category':
      return <CategoryPage category={route.category} />;
    case 'recent':
      return <RecentPage />;
    case 'favorites':
      return <FavoritesPage />;
    case 'career':
      return <CareerSponsorsPage />;
    case 'contact':
      return <ContactPage />;
    case 'privacy':
      return <PrivacyPage />;
    case 'settings':
      return <SettingsPage />;
    case 'tool':
      return <ToolPage slug={route.slug} />;
    case 'not-found':
      return <NotFoundPage missingPath={route.path} />;
  }
}

export function ExtApp() {
  const [rawPath, setRawPath] = useState(readHashPath);
  const route = useMemo(() => parseRoutePath(rawPath, getSavedLocale()), [rawPath]);

  useEffect(() => {
    const onHash = () => {
      setRawPath(readHashPath());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback(
    (canonicalPath: string, locale?: LocaleCode) => {
      const next = buildRoutePath(canonicalPath, locale ?? route.locale);
      if (window.location.hash !== `#${next}`) window.location.hash = next;
      setRawPath(next);
    },
    [route.locale]
  );

  const navigation = useMemo<NavigationValue>(
    () => ({ route, navigate, hrefFor: defaultHrefFor(route.locale), LinkComponent: HashLink }),
    [route, navigate]
  );

  // document.title (the web build uses Next.js metadata instead)
  useEffect(() => {
    const { locale } = route;
    if (route.kind === 'home') document.title = translate(locale, 'meta.homeTitle');
    else if (route.kind === 'tool') document.title = `${getToolMeta(route.slug, locale).name} — Localsmith`;
    else if (route.kind === 'category')
      document.title = `${translate(locale, `categories.${route.category}.name`)} — Localsmith`;
    else if (route.kind === 'not-found') document.title = '404 — Localsmith';
    else document.title = `${translate(locale, `nav.${route.kind}`)} — Localsmith`;
  }, [route]);

  return (
    <NavigationProvider value={navigation}>
      <LocaleProvider locale={route.locale}>
        <AppChrome>
          <RouteView route={route} />
        </AppChrome>
      </LocaleProvider>
    </NavigationProvider>
  );
}
