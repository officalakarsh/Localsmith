import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/noto-sans';
import '../styles/tokens.css';

import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { bootPreferences } from '../state/preferences';
import { ExtApp } from './ExtApp';

bootPreferences();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Suspense fallback={null}>
      <ExtApp />
    </Suspense>
  </StrictMode>
);
