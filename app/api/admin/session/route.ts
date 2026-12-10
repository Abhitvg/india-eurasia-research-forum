import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { clearAdminSession, createAdminSessionResponse, hasAdminSession, isSameOrigin, setAdminSession } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: hasAdminSession(request) });
}

export async function POST(request: NextRequest) {
  const configurationError = createAdminSessionResponse(request);
  if (configurationError) return configurationError;

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (attempt && attempt.resetAt > now && attempt.count >= 5) {
    return NextResponse.json({ success: false, message: 'Too many login attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof body.password !== 'string' || body.password.length > 256) {
    return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401 });
  }

  const configuredPassword = process.env.ADMIN_PASSWORD!;
  const supplied = Buffer.from(body.password);
  const expected = Buffer.from(configuredPassword);
  const matches = supplied.length === expected.length && timingSafeEqual(supplied, expected);

  if (!matches) {
    const current = loginAttempts.get(ip);
    loginAttempts.set(ip, { count: current && current.resetAt > now ? current.count + 1 : 1, resetAt: current && current.resetAt > now ? current.resetAt : now + 15 * 60_000 });
    return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401 });
  }
  loginAttempts.delete(ip);

  const response = NextResponse.json({ success: true });
  setAdminSession(response);
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  }
  const response = NextResponse.json({ success: true });
  clearAdminSession(response);
  return response;
}
