import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionToken, isValidSessionToken, passwordMatches, readAuthConfig, SESSION_TTL_SECONDS } from '../lib/session.ts';
import { rateLimit } from '../lib/rate-limit.ts';
import { cleanHtml } from '../lib/sanitize.ts';
import { detectImageType, safeImageName } from '../lib/upload.ts';
import { parseEnquiry } from '../lib/enquiry.ts';

const config = { password: 'correct horse battery', secret: 'x'.repeat(40) };

test('admin sign-in is disabled unless both settings are strong enough', () => {
  assert.equal(readAuthConfig({}), null);
  assert.equal(readAuthConfig({ ADMIN_PASSWORD: 'short', SESSION_SECRET: config.secret }), null);
  assert.equal(readAuthConfig({ ADMIN_PASSWORD: config.password }), null);
  assert.deepEqual(readAuthConfig({ ADMIN_PASSWORD: config.password, SESSION_SECRET: config.secret }), config);
});

test('sessions cannot be forged, expire, and end when the password changes', () => {
  const now = Date.now();
  const token = createSessionToken(config, now);
  assert.ok(passwordMatches(config.password, config));
  assert.ok(!passwordMatches('wrong', config));
  assert.ok(isValidSessionToken(token, config, now));
  assert.ok(!isValidSessionToken(token, config, now + SESSION_TTL_SECONDS * 1000 + 1000));
  const [expires, signature] = token.split('.');
  assert.ok(!isValidSessionToken(`${Number(expires) + 60}.${signature}`, config, now));
  assert.ok(!isValidSessionToken(token, { ...config, password: 'another long password' }, now));
  assert.ok(!isValidSessionToken(undefined, config, now));
  assert.ok(!isValidSessionToken('garbage', config, now));
});

test('rate limit blocks after the limit and resets after the window', () => {
  assert.deepEqual([1, 2, 3].map(() => rateLimit('k', 2, 1000, 0)), [true, true, false]);
  assert.ok(rateLimit('k', 2, 1000, 2000));
});

test('article HTML keeps formatting and loses anything that can run', () => {
  const dirty = '<p style="text-align:justify" onclick="x()">Hi <a href="javascript:alert(1)">a</a><script>alert(1)</script>'
    + '<img src="/images/a.webp" onerror="x()"><iframe src="https://evil.example"></iframe></p>';
  const clean = cleanHtml(dirty);
  assert.doesNotMatch(clean, /script|onclick|onerror|javascript:|iframe/i);
  assert.match(clean, /text-align:justify/);
  assert.match(clean, /<img src="\/images\/a.webp"/);
});

test('uploads are identified by content and cannot escape the images folder', () => {
  assert.equal(detectImageType(Buffer.from('RIFF0000WEBPVP8 ')), 'webp');
  assert.equal(detectImageType(Buffer.from('<svg xmlns="x"><script/></svg>')), null);
  for (const name of ['../../.github/workflows/x.yml', '..\\..\\a.webp', '../../../other-repo/contents/f', '..', '.env']) {
    assert.match(safeImageName(name, 'webp', 1), /^1_[A-Za-z0-9_-]+\.webp$/);
  }
});

test('form input is checked and cannot inject email headers', () => {
  assert.equal(parseEnquiry({ type: 'newsletter', email: 'nope' }), null);
  assert.equal(parseEnquiry(null), null);
  const enquiry = parseEnquiry({ type: 'contact', name: 'A', email: 'a@b.co', subject: 'Hi\r\nBcc: x@y.z', message: 'm' });
  assert.ok(enquiry && enquiry.type === 'contact');
  assert.doesNotMatch(enquiry.subject, /[\r\n]/);
});
