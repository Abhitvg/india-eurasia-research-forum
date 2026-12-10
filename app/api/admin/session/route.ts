import { NextResponse, type NextRequest } from 'next/server';
import { authConfig, fail, hasSession, isSameOrigin, SESSION_COOKIE } from '@/lib/auth';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { createSessionToken, passwordMatches, SESSION_TTL_SECONDS } from '@/lib/session';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const;

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { authenticated: hasSession(request), configured: !!authConfig() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403, 'Cross-site request refused.');
  const config = authConfig();
  if (!config) {
    return fail(503, 'Admin sign-in is not set up. Add ADMIN_PASSWORD (12+ characters) and SESSION_SECRET (32+ characters) in the hosting settings, then redeploy.');
  }
  if (!rateLimit(`login:${clientIp(request.headers)}`, 10, 15 * 60 * 1000)) {
    return fail(429, 'Too many attempts. Wait 15 minutes and try again.');
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.password !== 'string' || !passwordMatches(body.password, config)) {
    return fail(401, 'Incorrect password.');
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, createSessionToken(config), { ...cookieOptions, maxAge: SESSION_TTL_SECONDS });
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403, 'Cross-site request refused.');
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return response;
}
