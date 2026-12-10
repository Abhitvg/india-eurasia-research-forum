import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'ierf_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  return value && value.length >= 32 ? value : null;
}

function sign(value: string, key: string) {
  return createHmac('sha256', key).update(value).digest('base64url');
}

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function createAdminSessionResponse(request: NextRequest) {
  const key = secret();
  if (!key || !process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { success: false, message: 'Admin authentication is not configured on the server.' },
      { status: 503 },
    );
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  }
  return null;
}

export function setAdminSession(response: NextResponse) {
  const key = secret();
  if (!key) return;
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = String(expires);
  response.cookies.set(COOKIE_NAME, payload + '.' + sign(payload, key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSession(response: NextResponse) {
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}

export function hasAdminSession(request: NextRequest) {
  const key = secret();
  if (!key) return false;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  const expires = Number(payload);
  if (!Number.isSafeInteger(expires) || expires <= Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(payload, key));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function unauthorizedResponse() {
  return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
}
