// Checks content before it is committed, so a bad save cannot break the live site.
type Json = unknown;

const isObject = (v: Json): v is Record<string, Json> => !!v && typeof v === 'object' && !Array.isArray(v);
const typeName = (v: Json) => (Array.isArray(v) ? 'list' : v === null ? 'empty' : typeof v);

const SAFE_URL = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;
const URL_KEYS = new Set(['image', 'authorImage', 'pdf', 'url', 'link', 'href', 'linkedin', 'x', 'instagram', 'youtube', 'welcomeImage', 'siteLogo']);

// Every part of `value` must have the same type as the matching part of the published content.
function checkShape(value: Json, reference: Json, path: string, errors: string[]) {
  if (typeName(value) !== typeName(reference)) {
    errors.push(`${path} should be a ${typeName(reference)}`);
    return;
  }
  if (isObject(reference) && isObject(value)) {
    for (const key of Object.keys(reference)) {
      // Optional fields may be absent from an individual list entry.
      if (!(key in value)) {
        if (!path.includes('[')) errors.push(`${path ? `${path}.` : ''}${key} is missing`);
        continue;
      }
      checkShape(value[key], reference[key], path ? `${path}.${key}` : key, errors);
    }
  }
  if (Array.isArray(reference) && Array.isArray(value) && reference.length) {
    value.forEach((item, i) => checkShape(item, reference[0], `${path}[${i}]`, errors));
  }
}

function checkUrls(value: Json, path: string, errors: string[]) {
  if (Array.isArray(value)) return value.forEach((v, i) => checkUrls(v, `${path}[${i}]`, errors));
  if (!isObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPath = path ? `${path}.${key}` : key;
    if (URL_KEYS.has(key) && typeof child === 'string' && child.trim() && !SAFE_URL.test(child.trim())) {
      errors.push(`${childPath} must start with /, https://, mailto: or tel:`);
    } else {
      checkUrls(child, childPath, errors);
    }
  }
}

export function slugify(title: string): string {
  return title.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}

// Images drawn with next/image must be local or from a host listed in next.config.mjs, or the build fails.
const BUILD_SAFE_IMAGE = /^(\/(?!\/)|https:\/\/drive\.google\.com\/)/;

export function validateContent(content: Json, published: Json): string[] {
  const errors: string[] = [];
  checkShape(content, published, '', errors);
  if (errors.length) return errors;
  checkUrls(content, '', errors);

  const { home, publications } = content as { home: { welcomeImage: string }; publications: Record<string, string>[] };
  const optimised: [string, string | undefined][] = [
    ['home.welcomeImage', home.welcomeImage],
    ...publications.flatMap((p, i): [string, string | undefined][] => [
      [`publications[${i}].image`, p.image],
      [`publications[${i}].authorImage`, p.authorImage],
    ]),
  ];
  for (const [path, url] of optimised) {
    if (url && !BUILD_SAFE_IMAGE.test(url)) errors.push(`${path} must be an uploaded image or a Google Drive link`);
  }

  const seen = new Set<string>();
  publications.forEach((p, i) => {
    const name = p.title?.trim() ? `“${p.title.trim().slice(0, 60)}”` : `Article ${i + 1}`;
    for (const field of ['title', 'type', 'date', 'author']) {
      if (!p[field]?.trim()) errors.push(`${name} needs a ${field}`);
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(p.id ?? '')) errors.push(`${name} needs an ID made of letters, numbers and hyphens`);
    else if (seen.has(p.id)) errors.push(`${name} has the same ID as another article (${p.id})`);
    seen.add(p.id);
  });
  return errors;
}
