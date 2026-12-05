export const SITE_URL = "https://www.calls4u.ai";
export const SITE_NAME = "Calls4U";

export const SITE_LOGO_URL = `${SITE_URL}/image/Logo.svg`;
export const SITE_OG_IMAGE = "/opengraph-image.jpg";

export const SITE_CONTACT = {
  email: "salesagentswork@gmail.com",
  phone: "+380914810542",
  telegram: "https://t.me/calls4u_ai",
} as const;

export const SITE_SOCIAL = {
  linkedin: "https://www.linkedin.com/company/calls4u-ai",
  instagram: "https://www.instagram.com/calls4u.ai/",
  crunchbase: "https://www.crunchbase.com/organization/calls4u",
  g2: "https://www.g2.com/products/calls4u/reviews",
  productHunt: "https://www.producthunt.com/products/calls4u",
} as const;

export const SITE_SAME_AS = [
  SITE_CONTACT.telegram,
  SITE_SOCIAL.linkedin,
  SITE_SOCIAL.instagram,
  SITE_SOCIAL.crunchbase,
  SITE_SOCIAL.g2,
  SITE_SOCIAL.productHunt,
] as const;

export const BRAND_ALTERNATE_NAMES = [
  "Calls 4U",
  "Calls4You",
  "Calls For You",
  "calls4u.ai",
  "Каллс4Ю",
  "Каллс 4Ю",
  "Коллс4Ю",
  "Колс4Ю",
  "Калс4Ю",
  "Коллс фо Ю",
] as const;

export const LANDING_UPDATED_AT = "2026-11-12";

export const SITE_ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const SITE_WEBSITE_ID = `${SITE_URL}/#website`;
