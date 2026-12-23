import { useTranslations } from "next-intl";

import { WELCOME_POINTS } from "./tour-steps";

const FIRST_POINT_DELAY_MS = 260;
const POINT_STAGGER_MS = 70;

export const WelcomePoints = () => {
  const t = useTranslations("onboarding.steps.welcome");

  return (
    <>
      <ol className="mt-0.5 grid gap-2.5">
        {WELCOME_POINTS.map((point, index) => (
          <li
            key={point}
            className="animate-tour-item-in grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2.5 motion-reduce:animate-none"
            style={{ animationDelay: `${FIRST_POINT_DELAY_MS + index * POINT_STAGGER_MS}ms` }}
          >
            <span
              aria-hidden="true"
              className="bg-primary/10 text-primary row-span-2 grid size-6 place-items-center rounded-full text-xs font-semibold"
            >
              {index + 1}
            </span>
            <b className="text-sm leading-snug font-semibold">{t(`points.${point}.title`)}</b>
            <span className="text-muted-foreground text-xs leading-snug">
              {t(`points.${point}.text`)}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground border-t pt-2 text-xs leading-snug [@media(max-height:730px)]:hidden">
        {t("note")}
      </p>
    </>
  );
};
