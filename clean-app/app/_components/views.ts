'use client';

// Client boundary for the shared page views in src/components/pages. These are
// interactive (favorites, filters, file pickers, localStorage), so they render
// on the server for HTML/SEO and hydrate in the browser.
export { HomePage } from '../../src/components/pages/HomePage';
export { CategoryPage } from '../../src/components/pages/CategoryPage';
export { RecentPage } from '../../src/components/pages/RecentPage';
export { FavoritesPage } from '../../src/components/pages/FavoritesPage';
export { CareerSponsorsPage } from '../../src/components/pages/CareerSponsorsPage';
export { ContactPage } from '../../src/components/pages/ContactPage';
export { PrivacyPage } from '../../src/components/pages/PrivacyPage';
export { SettingsPage } from '../../src/components/pages/SettingsPage';
export { NotFoundPage } from '../../src/components/pages/NotFoundPage';
export { ToolPage } from '../../src/components/pages/ToolPage';
