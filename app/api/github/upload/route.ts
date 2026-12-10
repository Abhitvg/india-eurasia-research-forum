import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { hasAdminSession, isSameOrigin, unauthorizedResponse } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';
const OWNER = 'Abhitvg';
const REPO = 'india-eurasia-research-forum';
const BRANCH = 'main';
const MAX_FILE_SIZE = 8 * 1024 * 1024;

function validImage(buffer: Buffer, mime: string) {
  if (mime === 'image/jpeg') return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mime === 'image/webp') return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (mime === 'image/avif') return buffer.toString('ascii', 4, 12).includes('ftypavif');
  return false;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  if (!hasAdminSession(request)) return unauthorizedResponse();
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return NextResponse.json({ success: false, message: 'GitHub integration is not configured.' }, { status: 503 });

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) return NextResponse.json({ success: false, message: 'Missing image file.' }, { status: 400 });
    if (file.size === 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ success: false, message: 'Image must be between 1 byte and 8 MB.' }, { status: 413 });

    const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
    if (!extensions[file.type]) return NextResponse.json({ success: false, message: 'Only JPEG, PNG, WebP, and AVIF images are accepted.' }, { status: 415 });
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!validImage(buffer, file.type)) return NextResponse.json({ success: false, message: 'File signature does not match the declared image format.' }, { status: 415 });

    const filename = `${randomUUID()}.${extensions[file.type]}`;
    const githubPath = `public/images/${filename}`;
    const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${githubPath}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: `Upload editorial image ${filename}`, content: buffer.toString('base64'), branch: BRANCH }),
    });
    if (!response.ok) return NextResponse.json({ success: false, message: 'GitHub rejected the image upload.' }, { status: 502 });
    return NextResponse.json({ success: true, message: 'Image uploaded successfully.', url: `/images/${filename}` });
  } catch (error) {
    console.error('CMS image upload failed:', error);
    return NextResponse.json({ success: false, message: 'Unable to upload image.' }, { status: 400 });
  }
}
