import { defaultContent } from '@/src/data/siteContent';

// Plain article text, downloaded only when someone starts typing in the search box.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(
    Object.fromEntries(
      defaultContent.publications.map((p) => [
        p.id,
        p.content.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(),
      ]),
    ),
  );
}
