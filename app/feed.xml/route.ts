import { defaultContent } from '@/src/data/siteContent';
import { newestFirst, parseDate } from '@/lib/dates';
import { absoluteUrl, shorten } from '@/lib/seo';

export const dynamic = 'force-static';

const escape = (text: string) =>
  text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const items = newestFirst(defaultContent.publications).slice(0, 30).map((p) => {
    const url = escape(absoluteUrl(`/research/${p.id}`));
    const date = parseDate(p.date);
    return [
      '<item>',
      `<title>${escape(p.title)}</title>`,
      `<link>${url}</link>`,
      `<guid>${url}</guid>`,
      date ? `<pubDate>${date.toUTCString()}</pubDate>` : '',
      p.author ? `<dc:creator>${escape(p.author)}</dc:creator>` : '',
      `<description>${escape(shorten(p.description, 300))}</description>`,
      '</item>',
    ].join('');
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>',
    '<title>India Eurasia Research Forum</title>',
    `<link>${absoluteUrl('/research')}</link>`,
    '<description>Research and analysis on India and Eurasia.</description>',
    '<language>en</language>',
    ...items,
    '</channel></rss>',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
