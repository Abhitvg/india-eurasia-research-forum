import { NextResponse, type NextRequest } from 'next/server';
import { fail, requireAdmin } from '@/lib/auth';
import { GitHubError, repoConfig, writeFile } from '@/lib/github';
import { detectImageType, MAX_UPLOAD_BYTES, safeImageName } from '@/lib/upload';

export async function POST(request: NextRequest) {
  const refused = requireAdmin(request);
  if (refused) return refused;
  const repo = repoConfig();
  if (!repo) return fail(503, 'Publishing is not set up. Add GITHUB_TOKEN in the hosting settings, then redeploy.');

  if (Number(request.headers.get('content-length') ?? 0) > MAX_UPLOAD_BYTES + 10_000) {
    return fail(413, 'Images must be 4 MB or smaller.');
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return fail(400, 'No file was received.');
  if (file.size > MAX_UPLOAD_BYTES) return fail(413, 'Images must be 4 MB or smaller.');

  const data = Buffer.from(await file.arrayBuffer());
  const type = detectImageType(data);
  if (!type) return fail(415, 'Only JPG, PNG, GIF and WebP images can be uploaded.');
  const name = safeImageName(file.name, type);

  try {
    // No SHA is sent, so an existing file can never be overwritten.
    await writeFile(repo, `public/images/${name}`, data, `Upload image ${name} via CMS`);
    return NextResponse.json({ success: true, url: `/images/${name}` });
  } catch (error) {
    if (error instanceof GitHubError) return fail(502, error.message);
    console.error('Upload API error', error);
    return fail(500, 'The upload failed.');
  }
}
