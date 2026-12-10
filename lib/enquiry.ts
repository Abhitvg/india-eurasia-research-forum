// Validation and formatting for the public contact and newsletter forms.
export type Enquiry =
  | { type: 'contact'; name: string; email: string; subject: string; message: string }
  | { type: 'newsletter'; email: string };

const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
// Header fields must not contain line breaks.
const line = (value: unknown, max: number) => text(value, max).replace(/[\r\n]+/g, ' ');

export function parseEnquiry(body: any): Enquiry | null {
  const email = line(body?.email, 254);
  if (!EMAIL.test(email)) return null;
  if (body.type === 'newsletter') return { type: 'newsletter', email };
  if (body.type !== 'contact') return null;
  const name = line(body.name, 100);
  const subject = line(body.subject, 150);
  const message = text(body.message, 5000);
  return name && subject && message ? { type: 'contact', name, email, subject, message } : null;
}

export function toEmail(enquiry: Enquiry) {
  if (enquiry.type === 'newsletter') {
    return { subject: 'Newsletter subscription request', text: `Please add ${enquiry.email} to the newsletter.`, replyTo: enquiry.email };
  }
  return {
    subject: `Website enquiry: ${enquiry.subject}`,
    text: `From: ${enquiry.name} <${enquiry.email}>\n\n${enquiry.message}`,
    replyTo: enquiry.email,
  };
}
