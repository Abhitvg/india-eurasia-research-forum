import { NextRequest, NextResponse } from 'next/server';
import { isSameOrigin } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';
const recent = new Map<string, number>();

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  if (now - (recent.get(ip) || 0) < 60_000) return NextResponse.json({ success: false, message: 'Please wait before subscribing again.' }, { status: 429 });
  recent.set(ip, now);

  try {
    const body = await request.json();
    if (typeof body?.website === 'string' && body.website.trim()) return NextResponse.json({ success: true });
    const email = body?.email;
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Enter a valid email address.' }, { status: 400 });
    }
    const apiKey = process.env.RESEND_API_KEY;
    const audienceId = process.env.RESEND_AUDIENCE_ID;
    if (!apiKey || !audienceId) {
      return NextResponse.json({ success: false, message: 'Newsletter subscriptions are temporarily unavailable.' }, { status: 503 });
    }

    const response = await fetch(`https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), unsubscribed: false }),
    });
    if (!response.ok && response.status !== 409) {
      console.error('Newsletter provider rejected subscription:', response.status, await response.text());
      return NextResponse.json({ success: false, message: 'Subscription could not be completed. Please try again later.' }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request. Please try again.' }, { status: 400 });
  }
}
