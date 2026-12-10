import { NextRequest, NextResponse } from 'next/server';
import { clearAdminSession, createAdminSessionResponse, hasAdminSession, isSameOrigin, setAdminSession } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: hasAdminSession(request) });
}

export async function POST(request: NextRequest) {
  const configurationError = createAdminSessionResponse(request);
  if (configurationError) return configurationError;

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
  const { timingSafeEqual } = await import('node:crypto');
  const matches = supplied.length === expected.length && timingSafeEqual(supplied, expected);

  if (!matches) {
    return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401 });
  }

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
