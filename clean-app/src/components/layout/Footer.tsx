import { useT } from '../../i18n';
import { AppLink } from '../../navigation';

export function Footer() {
  const { t } = useT();

  return (
    <footer
      className="mt-auto px-4 sm:px-6 py-4 bg-[var(--bg-subtle)] text-xs text-[var(--ink-muted)] pb-20 lg:pb-4"
      style={{ borderBlockStart: 'var(--border)' }}
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-bold text-[var(--ink)]">{t('footer.attribution')}</span>
          <a
            href="mailto:workingwalkingdeadman@gmail.com"
            className="font-mono-jk font-bold underline hover:text-[var(--ink)]"
          >
            {t('footer.email')}
          </a>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold"
        >
          <span className="font-mono-jk hidden md:inline">{t('footer.tagline')}</span>
          <AppLink to="/career/" className="hover:underline">
            {t('nav.career')}
          </AppLink>
          <AppLink to="/privacy/" className="hover:underline">
            {t('nav.privacy')}
          </AppLink>
          <AppLink to="/contact/" className="hover:underline">
            {t('nav.contact')}
          </AppLink>
          <AppLink to="/settings/" className="hover:underline">
            {t('nav.settings')}
          </AppLink>
        </nav>
      </div>
    </footer>
  );
}
