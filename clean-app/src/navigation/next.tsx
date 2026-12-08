'use client';

import Link from 'next/link';
import { useRouter, useSelectedLayoutSegments } from 'next/navigation';
import { forwardRef, useCallback, useMemo, type ReactNode } from 'react';
import type { LocaleCode } from '../types/tool';
import { buildRoutePath, parseRoutePath } from '../utils/router';
import {
  NavigationProvider,
  defaultHrefFor,
  type LinkComponentProps,
  type NavigationValue
} from './index';

const NextLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(function NextLink(
  { href, ...rest },
  ref
) {
  // Prefetch off: category pages list dozens of tools; prefetching each would
  // trigger on-demand rendering of every non-English page in view.
  return <Link ref={ref} href={href} prefetch={false} {...rest} />;
});

/**
 * Next.js implementation of the navigation context. The route is derived from
 * the active layout segments (not usePathname) so it is identical on the server
 * and the client even though English URLs are rewritten to /en/... internally.
 */
export function NextNavigationProvider({
  locale,
  children
}: {
  locale: LocaleCode;
  children: ReactNode;
}) {
  const router = useRouter();
  const segments = useSelectedLayoutSegments();

  const route = useMemo(() => {
    const visible = segments.filter((s) => s && !s.startsWith('(') && !s.startsWith('__'));
    const raw = visible.length ? `/${visible.join('/')}/` : '/';
    return parseRoutePath(raw, locale);
  }, [segments, locale]);

  const navigate = useCallback(
    (canonicalPath: string, targetLocale?: LocaleCode) => {
      router.push(buildRoutePath(canonicalPath, targetLocale ?? locale));
    },
    [router, locale]
  );

  const value = useMemo<NavigationValue>(
    () => ({
      route,
      hrefFor: defaultHrefFor(locale),
      navigate,
      LinkComponent: NextLink
    }),
    [route, locale, navigate]
  );

  return <NavigationProvider value={value}>{children}</NavigationProvider>;
}
