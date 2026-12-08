import type { Metadata } from 'next';
import { NotFoundPage } from '../_components/views';

export const metadata: Metadata = {
  title: { absolute: '404 — Localsmith' },
  robots: { index: false }
};

export default function NotFound() {
  return <NotFoundPage />;
}
