import { NextResponse, type NextRequest } from 'next/server';
import { fail, requireAdmin } from '@/lib/auth';
import { CONTENT_PATH, GitHubError, readBlob, readContentFile, repoConfig, writeFile } from '@/lib/github';
import { merge } from '@/lib/merge';
import { cleanHtml } from '@/lib/sanitize';
import { slugify, validateContent } from '@/lib/validate';

const MAX_CONTENT_BYTES = 4 * 1024 * 1024;
const noStore = { 'Cache-Control': 'no-store' };

const missingToken = () => fail(503, 'Publishing is not set up. Add GITHUB_TOKEN in the hosting settings, then redeploy.');

function handle(error: unknown) {
  if (error instanceof GitHubError) return fail(error.status === 409 || error.status === 422 ? 409 : 502, error.message);
  console.error('Content API error', error);
  return fail(500, 'Something went wrong while talking to GitHub.');
}

/** The editor always starts from what is published right now, not from a cached copy. */
export async function GET(request: NextRequest) {
  const refused = requireAdmin(request);
  if (refused) return refused;
  const repo = repoConfig();
  if (!repo) return missingToken();
  try {
    const { text, sha } = await readContentFile(repo);
    return NextResponse.json({ success: true, content: JSON.parse(text), sha }, { headers: noStore });
  } catch (error) {
    return handle(error);
  }
}

// New articles get an ID from their title. This runs before merging, which matches articles by ID.
function assignIds(content: any) {
  if (!Array.isArray(content?.publications)) return content;
  const taken = new Set<string>(content.publications.map((p: any) => p?.id).filter(Boolean));
  const publications = content.publications.map((publication: any) => {
    if (!publication || publication.id || typeof publication.title !== 'string') return publication;
    const base = slugify(publication.title);
    let id = base;
    for (let n = 2; id && taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    return { ...publication, id };
  });
  return { ...content, publications };
}

// Only HTML that was edited is cleaned, so saving never rewrites untouched articles.
function cleanChanged(content: any, published: any) {
  if (!Array.isArray(content?.publications)) return content;
  const before = new Map<string, any>(published.publications.map((p: any) => [p.id, p]));
  const publications = content.publications.map((publication: any) => {
    if (!publication || typeof publication !== 'object') return publication;
    const next = { ...publication };
    for (const field of ['content', 'authorBio']) {
      if (typeof next[field] === 'string' && next[field] !== before.get(next.id)?.[field]) next[field] = cleanHtml(next[field]);
    }
    return next;
  });
  return { ...content, publications };
}

export async function POST(request: NextRequest) {
  const refused = requireAdmin(request);
  if (refused) return refused;
  const repo = repoConfig();
  if (!repo) return missingToken();

  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_CONTENT_BYTES) return fail(413, 'The content is too large to save.');
  let body: { content?: unknown; sha?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, 'The request was not valid.');
  }
  if (!body?.content || typeof body.content !== 'object' || typeof body.sha !== 'string' || !/^[0-9a-f]{40}$/.test(body.sha)) {
    return fail(400, 'The request was not valid. Reload the page and try again.');
  }

  try {
    const current = await readContentFile(repo);
    const published = JSON.parse(current.text);
    let content: any = assignIds(body.content);

    if (body.sha !== current.sha) {
      const base = JSON.parse(await readBlob(repo, body.sha));
      const merged = merge(base, content, published);
      if (merged.conflicts.length) {
        return fail(409, `Someone else changed the same part while you were editing: ${merged.conflicts.slice(0, 5).join(', ')}. Use Export to keep a copy of your work, then reload.`);
      }
      content = merged.value;
    }

    content = cleanChanged(content, published);
    const errors = validateContent(content, published);
    if (errors.length) return fail(400, `Not saved. ${errors.slice(0, 5).join('. ')}.`, { errors });

    const data = Buffer.from(`${JSON.stringify(content, null, 2)}\n`);
    const sha = await writeFile(repo, CONTENT_PATH, data, 'Content update via Git-Backed CMS', current.sha);
    return NextResponse.json({ success: true, content, sha }, { headers: noStore });
  } catch (error) {
    return handle(error);
  }
}
