const EXTERNAL_HREF_PATTERN = /^(https?:|mailto:)/i;
const INTERNAL_PATH_PATTERN = /^\/(?![/\\])/;

export const isInternalPath = (href: string): boolean => INTERNAL_PATH_PATTERN.test(href);

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const renderLink = (label: string, rawHref: string): string => {
  const href = rawHref.trim();

  if (isInternalPath(href)) return `<a href="${href}">${label}</a>`;
  if (EXTERNAL_HREF_PATTERN.test(href)) {
    return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  }

  return label;
};

export const formatChatMarkdown = (text: string): string =>
  escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, href: string) =>
      renderLink(label, href)
    )
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/((?:<li>[^]*?<\/li>\s*)+)/g, "<ul>$1</ul>")
    .replace(/\n/g, "<br>");
