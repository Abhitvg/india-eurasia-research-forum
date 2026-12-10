import sanitizeHtml from 'sanitize-html';
import { defaultContent } from '@/src/data/siteContent';
import { isoDate, newestFirst } from '@/lib/dates';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

const plain = (html: string) =>
  sanitizeHtml(html.replace(/<\/(p|h[1-6]|li|div|tr)>|<br\s*\/?>/gi, '$&\n'), { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/** Full article text for assistants that read this convention. Google Search does not use it. */
export function GET() {
  const articles = newestFirst(defaultContent.publications).map((p) => [
    `## ${p.title}`,
    `Author: ${p.author.trim()}`,
    `Published: ${isoDate(p.date) ?? p.date} by India Eurasia Research Forum`,
    `URL: ${absoluteUrl(`/research/${p.id}`)}`,
    '',
    plain(p.content) || p.description,
  ].join('\n'));

  return new Response(['# India Eurasia Research Forum: publications', ...articles].join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
