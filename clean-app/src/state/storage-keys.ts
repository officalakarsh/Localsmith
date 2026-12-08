// Pure constants (no React) so server code can share them with the client stores.
export const STORAGE_KEYS = {
  theme: 'jk_theme',
  locale: 'jk_locale',
  sidebarCollapsed: 'jk_sidebar_collapsed',
  favorites: 'jk_favorites',
  recents: 'jk_recents',
  supportDismissed: 'jk_support_dismissed'
} as const;

/**
 * Inline <head> script: applies the saved theme before first paint so there is
 * no light→dark flash. Mirrors getTheme()/resolveTheme() in preferences.ts.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var m=localStorage.getItem('${STORAGE_KEYS.theme}');if(m!=='light'&&m!=='dark'&&m!=='system')m='light';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`;
