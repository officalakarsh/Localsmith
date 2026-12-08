import { notFound } from 'next/navigation';

// Any unmatched path under a locale renders [locale]/not-found.tsx inside the app chrome.
export default function CatchAll() {
  notFound();
}
