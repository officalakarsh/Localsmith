'use client';

import type { ReactNode } from 'react';
import type { LocaleCode } from '../../src/types/tool';
import { LocaleProvider } from '../../src/i18n';
import { NextNavigationProvider } from '../../src/navigation/next';
import { AppChrome } from '../../src/shell/AppChrome';

/** Client-side providers + persistent app chrome, mounted once by the [locale] layout. */
export function Providers({ locale, children }: { locale: LocaleCode; children: ReactNode }) {
  return (
    <NextNavigationProvider locale={locale}>
      <LocaleProvider locale={locale}>
        <AppChrome>{children}</AppChrome>
      </LocaleProvider>
    </NextNavigationProvider>
  );
}
