'use client';

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI',
  'H2', 'H3', 'H4', 'BLOCKQUOTE', 'A', 'IMG', 'HR', 'CODE', 'PRE',
]);
const DROP_WITH_CONTENT = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'OPTION', 'META', 'LINK', 'BASE']);

function safeUrl(value: string, image = false) {
  try {
    const url = new URL(value, window.location.origin);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (image && url.protocol !== 'https:' && url.origin !== window.location.origin) return null;
    return value.startsWith('/') ? value : url.href;
  } catch {
    return null;
  }
}

export function sanitizeEditorialHtml(input: string) {
  const parsed = new DOMParser().parseFromString(input || '', 'text/html');

  const cleanNode = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      const element = child as HTMLElement;
      if (DROP_WITH_CONTENT.has(element.tagName)) {
        element.remove();
        continue;
      }
      cleanNode(element);
      if (!ALLOWED_TAGS.has(element.tagName)) {
        element.replaceWith(...Array.from(element.childNodes));
        continue;
      }

      const originalAttributes = Array.from(element.attributes);
      for (const attribute of originalAttributes) element.removeAttribute(attribute.name);

      if (element.tagName === 'A') {
        const href = element.getAttribute('href') || originalAttributes.find(a => a.name.toLowerCase() === 'href')?.value;
        const safe = href ? safeUrl(href) : null;
        if (safe) {
          element.setAttribute('href', safe);
          element.setAttribute('rel', 'noopener noreferrer');
          element.setAttribute('target', '_blank');
        }
      }
      if (element.tagName === 'IMG') {
        const src = originalAttributes.find(a => a.name.toLowerCase() === 'src')?.value;
        const alt = originalAttributes.find(a => a.name.toLowerCase() === 'alt')?.value || '';
        const title = originalAttributes.find(a => a.name.toLowerCase() === 'title')?.value;
        const safe = src ? safeUrl(src, true) : null;
        if (safe) {
          element.setAttribute('src', safe);
          element.setAttribute('alt', alt.slice(0, 300));
          if (title) element.setAttribute('title', title.slice(0, 300));
          element.setAttribute('loading', 'lazy');
          element.setAttribute('referrerpolicy', 'no-referrer');
        } else {
          element.remove();
        }
      }
    }
  };

  cleanNode(parsed.body);
  return parsed.body.innerHTML;
}
