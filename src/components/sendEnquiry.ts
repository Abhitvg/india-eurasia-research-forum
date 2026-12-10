export const CONTACT_EMAIL = 'connect@indiaeurasia.org';

export type SendResult = { ok: true } | { ok: false; message: string; mailto: string };

/** Posts a form. On any failure, returns a ready-made email link so nothing the visitor typed is lost. */
export async function sendEnquiry(fields: Record<string, string>): Promise<SendResult> {
  const subject = fields.type === 'newsletter' ? 'Newsletter subscription' : fields.subject;
  const body = fields.type === 'newsletter' ? `Please add ${fields.email} to the newsletter.` : `${fields.message}\n\n${fields.name}`;
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    if (response.ok) return { ok: true };
    const data = await response.json().catch(() => ({}));
    return { ok: false, mailto, message: data.message || 'The message could not be sent.' };
  } catch {
    return { ok: false, mailto, message: 'The message could not be sent.' };
  }
}
