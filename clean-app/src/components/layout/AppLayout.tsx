import { useState, type ReactNode } from 'react';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export interface AppLayoutProps {
  viewLabel: string;
  toolHeaderSlot?: ReactNode;
  toolActionsSlot?: ReactNode;
  hideFooter?: boolean;
  children: ReactNode;
}

export function AppLayout({
  viewLabel,
  toolHeaderSlot,
  toolActionsSlot,
  hideFooter = false,
  children
}: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="jk-app-shell">
      <Sidebar />

      <div className="jk-main-column">
        <TopBar
          viewLabel={viewLabel}
          toolHeaderSlot={toolHeaderSlot}
          toolActionsSlot={toolActionsSlot}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 min-w-0">{children}</main>

        {!hideFooter && <Footer />}
      </div>

      <MobileNav open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </div>
  );
}
