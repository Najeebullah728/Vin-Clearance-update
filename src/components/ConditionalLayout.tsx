'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import BackToTop from './BackToTop';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

/**
 * ConditionalLayout component that conditionally renders Header and Footer
 * based on the current route. Admin pages (except login) will not show
 * header and footer components.
 */
export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  
  // Check if current path is an admin path (but not login page)
  const isAdminPath = pathname?.startsWith('/admin') && pathname !== '/admin/login';
  
  // For admin pages (except login), render only children without header/footer
  if (isAdminPath) {
    return <>{children}</>;
  }
  
  // For all other pages (including admin login), render with header and footer
  return (
    <>
      <Header />
      <main id="main-content">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
