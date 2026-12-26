import { trackProps } from "@/components/landing/click-tracking";
import { CALL_FORM_HASH } from "@/components/landing/data";
import type { PromoBlock } from "@/content/blog/types";
import type { Locale } from "@/lib/i18n/config";
import { homePath } from "@/lib/i18n/paths";

interface ArticlePromoProps extends Omit<PromoBlock, "type"> {
  locale: Locale;
}

export const ArticlePromo = ({ text, linkLabel, locale }: ArticlePromoProps) => (
  <p className="note">
    {text}{" "}
    <a
      href={`${homePath(locale)}${CALL_FORM_HASH}`}
      {...trackProps("blog_cta_click", { location: "article_promo" })}
    >
      {linkLabel}
    </a>
  </p>
);
