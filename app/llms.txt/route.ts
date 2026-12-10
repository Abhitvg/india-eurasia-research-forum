import { defaultContent } from '@/src/data/siteContent';
import { newestFirst } from '@/lib/dates';
import { absoluteUrl, shorten } from '@/lib/seo';

export const dynamic = 'force-static';

const pages = [
  ['About', '/about', 'Mission and background'],
  ['Our People', '/our-people', 'Researchers and advisors'],
  ['Research', '/research', 'Publications and analysis'],
  ['BRICS Special Articles', '/brics-special-articles', 'BRICS research collection'],
  ['DigiEurasia', '/digieurasia', 'Community photo gallery'],
  ['Volga to Ganga', '/events/volga-to-ganga', 'Dialogue series'],
  ['IERF Talks', '/events/ierf-talks', 'Expert discussions'],
  ['Write for Us', '/write-for-us', 'Contribution guidelines'],
  ['Contact', '/contact', 'Get in touch'],
];

export function GET() {
  const link = (name: string, path: string, note: string) => `- [${name}](${absoluteUrl(path)}): ${note}`;
  const text = [
    '# India Eurasia Research Forum (IERF)',
    '',
    '> Research and analysis on geopolitics, security, economics and civilisational ties across Eurasia.',
    '',
    '## Pages',
    ...pages.map(([name, path, note]) => link(name, path, note)),
    '',
    '## Articles',
    ...newestFirst(defaultContent.publications).map((p) => link(p.title, `/research/${p.id}`, shorten(p.description))),
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
