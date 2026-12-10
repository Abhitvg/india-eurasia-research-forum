import { Suspense } from 'react';
import PublicationsClient from '@/src/components/PublicationsClient';

export const metadata = {
  title: 'BRICS Special Articles | IERF',
  description: 'Explore BRICS-focused research, expert perspectives, and policy analysis from the India Eurasia Research Forum.',
};

export default function BricsSpecialArticlesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center pt-20"><div className="w-8 h-8 border-4 border-[#1B3B5F] border-t-transparent rounded-full animate-spin"></div></div>}>
      <PublicationsClient section="brics" />
    </Suspense>
  );
}
