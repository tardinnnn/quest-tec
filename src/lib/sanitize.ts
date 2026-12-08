import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "li", "strong", "em", "b", "i",
  "code", "pre", "br", "blockquote", "a", "span", "table", "thead", "tbody", "tr", "th", "td", "hr",
];

/** Sanitiza HTML de teoria antes de renderizar. Nunca usar dangerouslySetInnerHTML com HTML cru do banco. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ["href", "title"],
    ALLOW_DATA_ATTR: false,
  });
}
