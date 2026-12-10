// Decides what an uploaded file really is from its first bytes, and names it on the server.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function detectImageType(data: Buffer): 'jpg' | 'png' | 'gif' | 'webp' | null {
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'jpg';
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (['GIF87a', 'GIF89a'].includes(data.toString('latin1', 0, 6))) return 'gif';
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export function safeImageName(original: string, extension: string, now = Date.now()): string {
  const base = original.split(/[\\/]/).pop()!.replace(/\.[^.]*$/, '')
    .replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  // The admin screen already prefixes a timestamp; do not add a second one.
  const stem = /^\d{13}_/.test(base) ? base : `${now}_${base || 'image'}`;
  return `${stem}.${extension}`;
}
