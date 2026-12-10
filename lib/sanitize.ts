// Cleans editor-supplied HTML: keeps formatting, images and links, removes anything that can run.
import sanitizeHtml from 'sanitize-html';

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'span', 'a', 'b', 'br', 'strong', 'em', 'i', 'u', 's', 'sup', 'sub', 'div', 'img', 'hr',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
    'table', 'thead', 'tbody', 'tr', 'td', 'th', 'colgroup', 'col', 'figure', 'figcaption',
  ],
  allowedAttributes: {
    '*': ['style', 'class', 'dir', 'lang', 'id', 'align', 'role', 'aria-level'],
    a: ['href', 'target', 'rel', 'name'],
    img: ['src', 'alt', 'width', 'height', 'loading'],
    td: ['colspan', 'rowspan'],
    th: ['colspan', 'rowspan', 'scope'],
    col: ['width', 'span'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
    }),
  },
};

export function cleanHtml(html: string): string {
  return sanitizeHtml(html, options);
}
