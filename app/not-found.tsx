import Link from 'next/link';

export const metadata = { title: 'Page not found | IERF' };

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 pt-44 pb-24 text-center">
      <h1 className="text-4xl font-bold text-[#1B3B5F]">Page not found</h1>
      <p className="mt-4 text-gray-600">The page may have moved. These are good places to start.</p>
      <nav aria-label="Suggested pages" className="mt-8 flex flex-wrap justify-center gap-6 font-bold text-[#E87722] underline">
        <Link href="/">Home</Link>
        <Link href="/research">Research</Link>
        <Link href="/our-people">Our People</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </div>
  );
}
