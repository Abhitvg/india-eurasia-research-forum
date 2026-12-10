import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { merge } from '../lib/merge.ts';
import { slugify, validateContent } from '../lib/validate.ts';
import { isoDate, isPast, newestFirst, parseDate } from '../lib/dates.ts';
import { authorsOf, findMember } from '../lib/authors.ts';

const live = () => JSON.parse(fs.readFileSync(new URL('../src/data/content.json', import.meta.url), 'utf8'));

test('the published content passes validation', () => {
  assert.deepEqual(validateContent(live(), live()), []);
});

test('saves that would break the site are rejected', () => {
  const broken = (change: (c: any) => void) => {
    const content = live();
    change(content);
    return validateContent(content, live());
  };
  assert.ok(broken((c) => delete c.home).length);
  assert.ok(broken((c) => (c.publications = {})).length);
  assert.ok(broken((c) => (c.publications[0].title = '')).length);
  assert.ok(broken((c) => (c.publications[0].id = c.publications[1].id)).length);
  assert.ok(broken((c) => (c.publications[0].id = '../x')).length);
  assert.ok(broken((c) => (c.settings.socials.x = 'javascript:alert(1)')).length);
  assert.ok(broken((c) => (c.publications[0].image = 'https://example.com/a.jpg')).length);
});

test('two editors changing different things are both kept', () => {
  const base = live();
  const mine = structuredClone(base);
  const theirs = structuredClone(base);
  mine.publications[0].title = 'My title';
  mine.publications.push({ ...base.publications[0], id: 'mine-new' });
  theirs.publications[1].title = 'Their title';
  theirs.publications.push({ ...base.publications[0], id: 'theirs-new' });
  theirs.home.heroTagline = 'Their tagline';

  const { value, conflicts } = merge(base, mine, theirs) as { value: any; conflicts: string[] };
  assert.deepEqual(conflicts, []);
  assert.equal(value.publications[0].title, 'My title');
  assert.equal(value.publications[1].title, 'Their title');
  assert.equal(value.home.heroTagline, 'Their tagline');
  const ids = value.publications.map((p: any) => p.id);
  assert.ok(ids.includes('mine-new') && ids.includes('theirs-new'));
});

test('changing the same field is reported instead of overwritten', () => {
  const base = live();
  const mine = structuredClone(base);
  const theirs = structuredClone(base);
  mine.home.heroTagline = 'A';
  theirs.home.heroTagline = 'B';
  assert.deepEqual(merge(base, mine, theirs).conflicts, ['home.heroTagline']);
});

test('deleting an article someone else did not touch is kept', () => {
  const base = live();
  const mine = structuredClone(base);
  const theirs = structuredClone(base);
  const [removed] = mine.publications.splice(2, 1);
  theirs.home.heroTagline = 'B';
  const { value, conflicts } = merge(base, mine, theirs) as { value: any; conflicts: string[] };
  assert.deepEqual(conflicts, []);
  assert.ok(!value.publications.some((p: any) => p.id === removed.id));
});

test('hand-typed dates sort newest first', () => {
  const iso = (s: string) => parseDate(s)?.toISOString().slice(0, 10);
  assert.equal(iso('27th October 2026'), '2026-10-27');
  assert.equal(iso('02 December, 2026'), '2026-12-02');
  assert.equal(iso('May 06, 2026'), '2026-05-06');
  assert.equal(iso('April 2026'), '2026-04-01');
  assert.equal(iso('2026'), '2026-01-01');
  assert.equal(parseDate('Ongoing'), null);
  assert.deepEqual(newestFirst([{ date: 'April 2026' }, { date: '16 Nov 2026' }, { date: '' }]).map((d) => d.date), ['16 Nov 2026', 'April 2026', '']);
  assert.equal(slugify('India’s DPI: A “Multipolar” Order?'), 'india-s-dpi-a-multipolar-order');
});

test('events move to the past only after their day or month ends', () => {
  const now = new Date('2026-12-10T12:00:00Z');
  assert.equal(isPast('June 02, 2026', now), true);
  assert.equal(isPast('10 December 2026', now), false);
  assert.equal(isPast('9th December 2026', now), true);
  assert.equal(isPast('December 2026', now), false);
  assert.equal(isPast('2026', now), false);
  assert.equal(isPast('Ongoing Platform', now), false);
});

test('dates given to search engines are no more precise than what was typed', () => {
  assert.equal(isoDate('27th October 2026'), '2026-10-27');
  assert.equal(isoDate('April 2026'), '2026-04');
  assert.equal(isoDate('2026'), '2026');
  assert.equal(isoDate('Ongoing'), undefined);
});

test('author pages join spellings of one person and skip the organisation', () => {
  const authors = authorsOf([{ author: 'Dr. Asha Rao ' }, { author: 'Asha Rao' }, { author: 'IERF' }]);
  assert.deepEqual(authors.map((a) => [a.slug, a.articles.length]), [['asha-rao', 2]]);
  const content = live();
  assert.ok(findMember(content.team, 'Pravesh Kumar Gupta'));
});
