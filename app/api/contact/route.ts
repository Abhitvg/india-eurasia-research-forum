import { NextRequest, NextResponse } from 'next/server';
import { isSameOrigin } from '@/src/lib/adminAuth';

export const runtime = 'nodejs';

const recent = new Map<string, number>();
function rateLimited(key: string) {
  const now = Date.now();
  const previous = recent.get(key) || 0;
  if (now - previous < 60_000) return true;
  recent.set(key, now);
  return false;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false, message: 'Invalid request origin.' }, { status: 403 });
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(forwarded)) return NextResponse.json({ success: false, message: 'Please wait before sending another message.' }, { status: 429 });

  try {
    const body = await request.json();
    if (typeof body?.website === 'string' && body.website.trim()) return NextResponse.json({ success: true });
    const { name, email, subject, message } = body || {};
    if (![name, email, subject, message].every(value => typeof value === 'string' && value.trim())) {
      return NextResponse.json({ success: false, message: 'Please complete all required fields.' }, { status: 400 });
    }
    if (name.length > 120 || email.length > 254 || subject.length > 180 || message.length > 8000 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Please check your details and try again.' }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.IERF_CONTACT_EMAIL;
    if (!apiKey || !from || !to) {
      return NextResponse.json({ success: false, message: 'The contact service is temporarily unavailable. Please email connect@indiaeurasia.org directly.' }, { status: 503 });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `IERF website inquiry: ${subject.trim()}`,
        text: `Name: ${name.trim()}\nEmail: ${email.trim()}\nSubject: ${subject.trim()}\n\n${message.trim()}`,
      }),
    });
    if (!response.ok) {
      console.error('Contact email provider rejected request:', response.status, await response.text());
      return NextResponse.json({ success: false, message: 'We could not deliver your message. Please email connect@indiaeurasia.org directly.' }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request. Please try again.' }, { status: 400 });
  }
}
