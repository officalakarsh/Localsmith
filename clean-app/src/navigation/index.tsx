import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type Ref
} from 'react';
import type { LocaleCode, ParsedRoute } from '../types/tool';
import { setSavedLocale } from '../state/preferences';
import { loadLocaleBundle } from '../i18n/core';
import { buildRoutePath, routeToCanonicalPath } from '../utils/router';

/**
 * Bundler/framework-agnostic navigation. Shared UI only talks to this context;
 * the Next.js app provides it via next/link + next/navigation
 * (src/navigation/next.tsx) and the extension via a hash router (src/ext/).
 */
export type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

export interface NavigationValue {
  /** The current route, parsed from the URL. */
  route: ParsedRoute;
  /** Turns a canonical (locale-free) path into an href for the given/current locale. */
  hrefFor: (canonicalPath: string, locale?: LocaleCode) => string;
  /** Programmatic navigation to a canonical path. */
  navigate: (canonicalPath: string, locale?: LocaleCode) => void;
  /** Anchor implementation (next/link on web, plain <a href="#/..."> in the extension). */
  LinkComponent: ComponentType<LinkComponentProps>;
}

const NavigationContext = createContext<NavigationValue | null>(null);

export const NavigationProvider = NavigationContext.Provider;

export function useNavigation(): NavigationValue {
  const value = useContext(NavigationContext);
  if (!value) {
    throw new Error('useNavigation must be used inside a NavigationProvider');
  }
  return value;
}

export function useRoute(): ParsedRoute {
  return useNavigation().route;
}

/** Switches language: persists the preference and moves to the same page in that locale. */
export function useChangeLocale(): (locale: LocaleCode) => void {
  const { route, navigate } = useNavigation();
  return useCallback(
    (locale: LocaleCode) => {
      void loadLocaleBundle(locale).then(() => {
        setSavedLocale(locale);
        navigate(routeToCanonicalPath(route), locale);
      });
    },
    [route, navigate]
  );
}

export type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  /** Canonical, locale-free path such as `/tools/qr-generator/`. */
  to: string;
  /** Override the locale (defaults to the current one). */
  locale?: LocaleCode;
};

/** Locale-aware internal link. Renders a real <a href>, so it is crawlable and middle-clickable. */
export const AppLink = forwardRef<HTMLAnchorElement, AppLinkProps>(function AppLink(
  { to, locale, ...rest },
  ref
) {
  const { hrefFor, LinkComponent } = useNavigation();
  return <LinkComponent ref={ref} href={hrefFor(to, locale)} {...rest} />;
});

export function defaultHrefFor(currentLocale: LocaleCode) {
  return (canonicalPath: string, locale?: LocaleCode) =>
    buildRoutePath(canonicalPath, locale ?? currentLocale);
}
