import { NextResponse, type NextRequest } from 'next/server';
import { isValidSessionToken, readAuthConfig } from './session.ts';

export const SESSION_COOKIE = 'ierf_session';

export function authConfig() {
  return readAuthConfig(process.env);
}

export function hasSession(request: NextRequest): boolean {
  const config = authConfig();
  return !!config && isValidSessionToken(request.cookies.get(SESSION_COOKIE)?.value, config);
}

/** Browsers send Origin on cross-site writes; reject any that is not this site. */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function fail(status: number, message: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json(
    { success: false, message, ...extra },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

/** Returns an error response when the request is not allowed, otherwise null. */
export function requireAdmin(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403, 'Cross-site request refused.');
  if (!hasSession(request)) return fail(401, 'Please sign in again.');
  return null;
}
