import { NextResponse, type NextRequest } from 'next/server';
import { fail, isSameOrigin } from '@/lib/auth';
import { parseEnquiry, toEmail } from '@/lib/enquiry';
import { clientIp, rateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403, 'Cross-site request refused.');
  if (!rateLimit(`contact:${clientIp(request.headers)}`, 5, 10 * 60 * 1000)) {
    return fail(429, 'Too many messages. Please try again later.');
  }

  const body = await request.json().catch(() => null);
  // Honeypot: people never see this field, so anything in it is a bot. Pretend it worked.
  if (body?.website) return NextResponse.json({ success: true });
  const enquiry = parseEnquiry(body);
  if (!enquiry) return fail(400, 'Please check the details and try again.');

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM?.trim();
  const to = process.env.CONTACT_TO?.trim() || 'connect@indiaeurasia.org';
  // Never claim success when nothing can be delivered: the form offers email instead.
  if (!apiKey || !from) return fail(503, 'The form is not connected to email yet.');

  const { subject, text, replyTo } = toEmail(enquiry);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text, reply_to: replyTo }),
  }).catch(() => null);

  if (!response?.ok) {
    console.error('Email delivery failed', response?.status);
    return fail(502, 'The message could not be delivered.');
  }
  return NextResponse.json({ success: true });
}
