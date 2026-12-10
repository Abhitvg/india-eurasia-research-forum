// Signed, expiring session tokens. Pure functions so they can be unit tested.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_TTL_SECONDS = 8 * 60 * 60;
export const MIN_PASSWORD_LENGTH = 12;
export const MIN_SECRET_LENGTH = 32;

export interface AuthConfig {
  password: string;
  secret: string;
}

/** Returns null (so every protected route fails closed) unless both values are set and long enough. */
export function readAuthConfig(env: Record<string, string | undefined>): AuthConfig | null {
  const password = env.ADMIN_PASSWORD?.trim();
  const secret = env.SESSION_SECRET?.trim();
  if (!password || !secret) return null;
  if (password.length < MIN_PASSWORD_LENGTH || secret.length < MIN_SECRET_LENGTH) return null;
  return { password, secret };
}

const digest = (value: string) => createHash('sha256').update(value).digest();

export function passwordMatches(candidate: string, config: AuthConfig): boolean {
  return timingSafeEqual(digest(candidate), digest(config.password));
}

// The password is part of the signing key, so changing it signs everyone out.
function sign(payload: string, config: AuthConfig): string {
  const key = createHmac('sha256', config.secret).update(config.password).digest();
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function createSessionToken(config: AuthConfig, now = Date.now()): string {
  const expires = String(Math.floor(now / 1000) + SESSION_TTL_SECONDS);
  return `${expires}.${sign(expires, config)}`;
}

export function isValidSessionToken(token: string | undefined, config: AuthConfig, now = Date.now()): boolean {
  if (!token) return false;
  const [expires, signature, extra] = token.split('.');
  if (!expires || !signature || extra !== undefined) return false;
  const expected = Buffer.from(sign(expires, config));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  return Number(expires) * 1000 > now;
}
