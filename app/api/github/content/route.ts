import { NextRequest, NextResponse } from 'next/server';
import { hasAdminSession, isSameOrigin, unauthorizedResponse } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';

const OWNER = 'Abhitvg';
const REPO = 'india-eurasia-research-forum';
const PATH = 'src/data/content.json';
const BRANCH = 'main';

function getToken() {
  return process.env.GITHUB_TOKEN?.trim() || null;
}

function githubHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
}

export async function GET(request: NextRequest) {
  if (!hasAdminSession(request)) return unauthorizedResponse();
  const token = getToken();
  if (!token) return NextResponse.json({ ok: false, error: 'GitHub integration is not configured.' }, { status: 503 });
  const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}`, { headers: githubHeaders(token), cache: 'no-store' });
  return NextResponse.json({ ok: response.ok }, { status: response.ok ? 200 : 502 });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  if (!hasAdminSession(request)) return unauthorizedResponse();
  const token = getToken();
  if (!token) return NextResponse.json({ success: false, message: 'GitHub integration is not configured.' }, { status: 503 });

  try {
    const raw = await request.text();
    if (raw.length > 2_000_000) return NextResponse.json({ success: false, message: 'Content payload exceeds the 2 MB limit.' }, { status: 413 });
    const content = JSON.parse(raw)?.content;
    if (!content || typeof content !== 'object' || Array.isArray(content) || !Array.isArray(content.publications)) {
      return NextResponse.json({ success: false, message: 'Invalid content structure.' }, { status: 400 });
    }

    const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`;
    const current = await fetch(`${apiUrl}?ref=${BRANCH}`, { headers: githubHeaders(token), cache: 'no-store' });
    if (!current.ok) return NextResponse.json({ success: false, message: 'Unable to read current content revision.' }, { status: 502 });
    const currentFile = await current.json();

    const saved = await fetch(apiUrl, {
      method: 'PUT',
      headers: { ...githubHeaders(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Update IERF website content via authenticated CMS',
        content: Buffer.from(JSON.stringify(content, null, 2)).toString('base64'),
        sha: currentFile.sha,
        branch: BRANCH,
      }),
    });
    if (saved.status === 409 || saved.status === 422) {
      return NextResponse.json({ success: false, message: 'Content changed on GitHub. Refresh and retry.' }, { status: 409 });
    }
    if (!saved.ok) return NextResponse.json({ success: false, message: 'GitHub rejected the content update.' }, { status: 502 });
    return NextResponse.json({ success: true, message: 'Content committed. Hosting deployment will start through the configured integration.' });
  } catch (error) {
    console.error('CMS content save failed:', error);
    return NextResponse.json({ success: false, message: 'Unable to save content.' }, { status: 400 });
  }
}
