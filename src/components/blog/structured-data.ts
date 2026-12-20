import { getLandingCopy } from "@/components/landing/copy";
import { CLAUDE_PAGE_UPDATED_AT } from "@/content/blog/claude";
import type { ClaudePage } from "@/content/blog/claude/types";
import type { BlogPost, BlogPostSummary, FaqEntry, PostBlock } from "@/content/blog/types";
import type { Locale } from "@/lib/i18n/config";
import { blogUrl, claudeUrl, homeUrl, postUrl } from "@/lib/i18n/paths";
import { isoDate } from "@/lib/seo";
import { SITE_OG_IMAGE, SITE_ORGANIZATION_ID, SITE_URL, SITE_WEBSITE_ID } from "@/lib/site";
import {
  buildBreadcrumbNode,
  buildGraph,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/structured-data";

const OG_IMAGE_URL = `${SITE_URL}${SITE_OG_IMAGE}`;

const getBlockTexts = (block: PostBlock): readonly string[] => {
  switch (block.type) {
    case "list":
      return block.items;
    case "dialog":
      return block.lines.map((line) => line.text);
    case "call":
      return [block.label, block.display, block.text];
    case "faq":
      return block.items.flatMap((item) => [item.question, item.answer]);
    default:
      return [block.text];
  }
};

const countWords = (post: BlogPost): number =>
  post.blocks.flatMap(getBlockTexts).join(" ").split(/\s+/).filter(Boolean).length;

const getFaqEntries = (post: BlogPost): readonly FaqEntry[] =>
  post.blocks.flatMap((block) => (block.type === "faq" ? block.items : []));

const buildFaqNodes = (url: string, locale: Locale, entries: readonly FaqEntry[]): object[] => {
  if (entries.length === 0) return [];
  return [
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      isPartOf: { "@id": `${url}#webpage` },
      inLanguage: locale,
      mainEntity: entries.map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: { "@type": "Answer", text: entry.answer },
      })),
    },
  ];
};

export const buildPostGraph = (locale: Locale, post: BlogPost): object => {
  const copy = getLandingCopy(locale);
  const url = postUrl(locale, post.slug);
  const blogPageUrl = blogUrl(locale);
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;

  return buildGraph([
    buildOrganizationNode(copy.seo.organizationDescription),
    buildWebsiteNode(locale),
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: post.title,
      description: post.excerpt,
      inLanguage: locale,
      isPartOf: { "@id": SITE_WEBSITE_ID },
      breadcrumb: { "@id": breadcrumbId },
      primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE_URL },
    },
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: post.title,
      description: post.excerpt,
      url,
      mainEntityOfPage: { "@id": pageId },
      image: OG_IMAGE_URL,
      datePublished: isoDate(post.publishedAt),
      dateModified: isoDate(post.updatedAt),
      author: { "@id": SITE_ORGANIZATION_ID },
      publisher: { "@id": SITE_ORGANIZATION_ID },
      inLanguage: locale,
      articleSection: post.category,
      ...(post.keywords?.length ? { keywords: post.keywords.join(", ") } : {}),
      wordCount: countWords(post),
      timeRequired: `PT${post.readMinutes}M`,
      isPartOf: { "@type": "Blog", "@id": `${blogPageUrl}#blog`, name: copy.blog.name },
    },
    buildBreadcrumbNode(breadcrumbId, [
      { name: copy.seo.breadcrumbHome, url: homeUrl(locale) },
      { name: copy.blog.index.heading, url: blogPageUrl },
      { name: post.title, url },
    ]),
    ...buildFaqNodes(url, locale, getFaqEntries(post)),
  ]);
};

export const buildClaudePageGraph = (locale: Locale, page: ClaudePage): object => {
  const copy = getLandingCopy(locale);
  const url = claudeUrl(locale);
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;

  return buildGraph([
    buildOrganizationNode(copy.seo.organizationDescription),
    buildWebsiteNode(locale),
    {
      "@type": "WebPage",
      "@id": pageId,
      url,
      name: page.metaTitle,
      description: page.metaDescription,
      inLanguage: locale,
      dateModified: isoDate(CLAUDE_PAGE_UPDATED_AT),
      isPartOf: { "@id": SITE_WEBSITE_ID },
      publisher: { "@id": SITE_ORGANIZATION_ID },
      breadcrumb: { "@id": breadcrumbId },
      primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE_URL },
    },
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: page.title,
      description: page.metaDescription,
      url,
      mainEntityOfPage: { "@id": pageId },
      image: OG_IMAGE_URL,
      dateModified: isoDate(CLAUDE_PAGE_UPDATED_AT),
      author: { "@id": SITE_ORGANIZATION_ID },
      publisher: { "@id": SITE_ORGANIZATION_ID },
      inLanguage: locale,
    },
    buildBreadcrumbNode(breadcrumbId, [
      { name: copy.seo.breadcrumbHome, url: homeUrl(locale) },
      { name: copy.blog.index.heading, url: blogUrl(locale) },
      { name: page.title, url },
    ]),
  ]);
};

export const buildBlogIndexGraph = (locale: Locale, posts: readonly BlogPostSummary[]): object => {
  const copy = getLandingCopy(locale);
  const url = blogUrl(locale);
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;

  return buildGraph([
    buildOrganizationNode(copy.seo.organizationDescription),
    buildWebsiteNode(locale),
    {
      "@type": "CollectionPage",
      "@id": pageId,
      url,
      name: copy.blog.index.title,
      description: copy.blog.index.schemaDescription,
      inLanguage: locale,
      isPartOf: { "@id": SITE_WEBSITE_ID },
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": `${url}#blog` },
    },
    {
      "@type": "Blog",
      "@id": `${url}#blog`,
      url,
      name: copy.blog.name,
      inLanguage: locale,
      publisher: { "@id": SITE_ORGANIZATION_ID },
      blogPost: posts.map((post) => ({
        "@type": "BlogPosting",
        "@id": `${postUrl(locale, post.slug)}#article`,
        headline: post.title,
        url: postUrl(locale, post.slug),
        datePublished: isoDate(post.publishedAt),
      })),
    },
    buildBreadcrumbNode(breadcrumbId, [
      { name: copy.seo.breadcrumbHome, url: homeUrl(locale) },
      { name: copy.blog.index.heading, url },
    ]),
  ]);
};
