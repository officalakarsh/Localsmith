// Server-safe tool catalog: pure data generated from the batch manifests by
// scripts/generate-registries.mjs. Use this from Next.js server code (pages,
// generateMetadata, sitemap). Client code uses ./registry (which has load()).
import type { CategoryId } from '../types/tool';
import catalogData from './catalog.generated.json';

export interface CatalogEntry {
  slug: string;
  category: CategoryId;
  secondaryCategories?: CategoryId[];
  featured?: boolean;
}

export const TOOL_CATALOG = catalogData as CatalogEntry[];

const BY_SLUG = new Map(TOOL_CATALOG.map((entry) => [entry.slug, entry]));

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return BY_SLUG.get(slug);
}

export function getAllToolSlugs(): string[] {
  return TOOL_CATALOG.map((entry) => entry.slug);
}
