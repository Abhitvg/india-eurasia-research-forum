import { NextResponse, type NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { requireAdmin } from '@/lib/auth';

function getImages(dir: string, base: string, result: string[] = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) getImages(fullPath, base, result);
    else if (/\.(jpe?g|png|webp|svg|gif|avif)$/i.test(entry.name)) result.push(fullPath.slice(base.length).replace(/\\/g, '/'));
  }
  return result;
}

export async function GET(request: NextRequest) {
  const refused = requireAdmin(request);
  if (refused) return refused;
  const publicDir = path.join(process.cwd(), 'public');
  return NextResponse.json(getImages(publicDir, publicDir), { headers: { 'Cache-Control': 'no-store' } });
}
