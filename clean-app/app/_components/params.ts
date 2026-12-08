import { notFound } from 'next/navigation';
import type { LocaleCode } from '../../src/types/tool';
import { isValidLocale } from '../../src/utils/router';

export type LocaleParams = Promise<{ locale: string }>;

/** Resolves and validates the [locale] route param (404 for unknown locales). */
export async function resolveLocale(params: LocaleParams): Promise<LocaleCode> {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  return locale;
}
