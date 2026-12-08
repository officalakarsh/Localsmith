import { createContext, createElement, use, useCallback, useContext, type ReactNode } from 'react';
import type { LocaleCode } from '../types/tool';
import { setSavedLocale } from '../state/preferences';
import { isRtlLocaleCode } from '../utils/router';
import {
  getToolMeta,
  isLocaleBundleLoaded,
  loadLocaleBundle,
  translate
} from './core';

export * from './core';

/**
 * The active locale comes from the URL (Next.js route param, or the extension's
 * hash route), never from storage, so server and client render identically.
 */
const LocaleContext = createContext<LocaleCode>('en');

export function LocaleProvider({ locale, children }: { locale: LocaleCode; children: ReactNode }) {
  // Suspend (on the server and during hydration) until the dictionary is ready,
  // so the HTML is rendered in the right language.
  if (!isLocaleBundleLoaded(locale)) {
    use(loadLocaleBundle(locale));
  }
  return createElement(LocaleContext.Provider, { value: locale }, children);
}

export async function setLocale(locale: LocaleCode): Promise<void> {
  await loadLocaleBundle(locale);
  setSavedLocale(locale);
}

export function useLocale(): LocaleCode {
  return useContext(LocaleContext);
}

export function useT() {
  const locale = useContext(LocaleContext);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale]
  );

  const toolMeta = useCallback((slug: string) => getToolMeta(slug, locale), [locale]);

  return {
    t,
    locale,
    isRtl: isRtlLocaleCode(locale),
    toolMeta,
    setLocale
  };
}
