"use client";

import { usePathname } from 'next/navigation';
import React from 'react';
import { MotionConfig } from 'motion/react';
import Header from './Header';
import MainWrapper from './MainWrapper';

/**
 * Conditionally renders Header, MainWrapper, and Footer ONLY for non-admin routes.
 * On /admin routes, renders children directly so the admin panel gets a clean full-viewport layout.
 */
export default function AdminLayoutGuard({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <MainWrapper>{children}</MainWrapper>
      {footer}
    </MotionConfig>
  );
}
