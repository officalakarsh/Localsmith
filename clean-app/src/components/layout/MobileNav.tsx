import { useEffect } from 'react';
import { Clock, Home, Search, Settings, Star, X } from 'lucide-react';
import { useT } from '../../i18n';
import { AppLink, useRoute } from '../../navigation';
import { useShell } from '../../shell/context';
import { Sidebar } from './Sidebar';

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_LINK_CLASS =
  'flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-bold cursor-pointer';

export function MobileNav({ open, onClose }: MobileNavProps) {
  const { t } = useT();
  const route = useRoute();
  const { openCommandPalette } = useShell();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Close the drawer whenever the route changes (link inside it was followed)
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
          <div
            className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[var(--bg-subtle)] flex flex-col"
            style={{ borderInlineEnd: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-2.5 end-2.5 z-20 p-1.5 bg-[var(--surface)] jk-tactile-sm cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <Sidebar compactDrawer onCloseDrawer={onClose} />
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] flex items-center justify-around py-1.5 px-2"
        style={{ borderBlockStart: 'var(--border)' }}
      >
        <AppLink to="/" className={QUICK_LINK_CLASS}>
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>{t('nav.home')}</span>
        </AppLink>
        <button type="button" onClick={openCommandPalette} className={QUICK_LINK_CLASS}>
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>{t('topBar.searchHint')}</span>
        </button>
        <AppLink to="/recent/" className={QUICK_LINK_CLASS}>
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>{t('nav.recent')}</span>
        </AppLink>
        <AppLink to="/favorites/" className={QUICK_LINK_CLASS}>
          <Star className="w-4 h-4" aria-hidden="true" />
          <span>{t('nav.favorites')}</span>
        </AppLink>
        <AppLink to="/settings/" className={QUICK_LINK_CLASS}>
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>{t('nav.settings')}</span>
        </AppLink>
      </nav>
    </>
  );
}
