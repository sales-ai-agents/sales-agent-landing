"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";

import {
  ACCEPT_ALL,
  NECESSARY_ONLY,
  OPEN_COOKIE_SETTINGS_EVENT,
  parseConsent,
  readConsentRaw,
  saveConsent,
  subscribeToConsent,
  type ConsentChoice,
} from "@/lib/cookie-consent";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

import { getCookieConsentCopy, type CookieConsentCopy } from "./cookie-consent-copy";
import styles from "./cookie-consent.module.css";

const SERVER_SNAPSHOT = "server";

const getSnapshot = (): string => readConsentRaw() ?? "";
const getServerSnapshot = (): string => SERVER_SNAPSHOT;

type View = "summary" | "settings";

interface CookieConsentBannerProps {
  locale: Locale;
  className?: string;
}

export function CookieConsentBanner({ locale, className }: CookieConsentBannerProps) {
  const raw = useSyncExternalStore(subscribeToConsent, getSnapshot, getServerSnapshot);
  const [reopened, setReopened] = useState(false);
  const [view, setView] = useState<View>("summary");
  const [draft, setDraft] = useState<ConsentChoice>(NECESSARY_ONLY);
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const copy = getCookieConsentCopy(locale);

  useEffect(() => {
    const openSettings = (): void => {
      setDraft(parseConsent(readConsentRaw()) ?? NECESSARY_ONLY);
      setView("settings");
      setReopened(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  useEffect(() => {
    if (reopened) rootRef.current?.focus();
  }, [reopened]);

  if (raw === SERVER_SNAPSHOT) return null;
  const stored = parseConsent(raw);
  if (stored && !reopened) return null;

  const close = (): void => {
    setReopened(false);
    setView("summary");
  };
  const choose = (choice: ConsentChoice): void => {
    saveConsent(choice);
    close();
  };
  const customise = (): void => {
    setDraft(stored ?? NECESSARY_ONLY);
    setView("settings");
  };
  const closeOnEscape = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === "Escape" && stored) close();
  };

  return (
    <section
      ref={rootRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={cn(styles.root, className)}
      onKeyDown={closeOnEscape}
    >
      {stored ? (
        <button type="button" className={styles.close} aria-label={copy.close} onClick={close}>
          ×
        </button>
      ) : null}
      <p id={titleId} className={styles.title}>
        {copy.title}
      </p>
      <p className={styles.text}>
        {copy.text} <a href={copy.policyHref}>{copy.policyLabel}</a>
      </p>
      {view === "settings" ? (
        <ConsentSettings copy={copy} draft={draft} onDraftChange={setDraft} onChoose={choose} />
      ) : (
        <ConsentSummary copy={copy} onChoose={choose} onCustomise={customise} />
      )}
    </section>
  );
}

interface ConsentSummaryProps {
  copy: CookieConsentCopy;
  onChoose: (choice: ConsentChoice) => void;
  onCustomise: () => void;
}

function ConsentSummary({ copy, onChoose, onCustomise }: ConsentSummaryProps) {
  return (
    <>
      <div className={styles.actions}>
        <button
          type="button"
          className={cn(styles.button, styles.primary)}
          onClick={() => onChoose(ACCEPT_ALL)}
        >
          {copy.acceptAll}
        </button>
        <button
          type="button"
          className={cn(styles.button, styles.secondary)}
          onClick={() => onChoose(NECESSARY_ONLY)}
        >
          {copy.necessaryOnly}
        </button>
      </div>
      <button type="button" className={styles.textButton} onClick={onCustomise}>
        {copy.customise}
      </button>
    </>
  );
}

interface ConsentSettingsProps {
  copy: CookieConsentCopy;
  draft: ConsentChoice;
  onDraftChange: (draft: ConsentChoice) => void;
  onChoose: (choice: ConsentChoice) => void;
}

function ConsentSettings({ copy, draft, onDraftChange, onChoose }: ConsentSettingsProps) {
  const toggle =
    (key: keyof ConsentChoice) =>
    (event: ChangeEvent<HTMLInputElement>): void =>
      onDraftChange({ ...draft, [key]: event.target.checked });

  return (
    <>
      <ul className={styles.categories}>
        <li className={styles.category}>
          <CategoryText title={copy.necessary.title} description={copy.necessary.description} />
          <span className={styles.alwaysOn}>{copy.alwaysOn}</span>
        </li>
        <CategoryToggle
          title={copy.analytics.title}
          description={copy.analytics.description}
          checked={draft.analytics}
          onChange={toggle("analytics")}
        />
        <CategoryToggle
          title={copy.marketing.title}
          description={copy.marketing.description}
          checked={draft.marketing}
          onChange={toggle("marketing")}
        />
      </ul>
      <div className={styles.actions}>
        <button
          type="button"
          className={cn(styles.button, styles.primary)}
          onClick={() => onChoose(draft)}
        >
          {copy.save}
        </button>
        <button
          type="button"
          className={cn(styles.button, styles.secondary)}
          onClick={() => onChoose(ACCEPT_ALL)}
        >
          {copy.acceptAll}
        </button>
      </div>
    </>
  );
}

interface CategoryTextProps {
  title: string;
  description: string;
}

function CategoryText({ title, description }: CategoryTextProps) {
  return (
    <span className={styles.categoryText}>
      <span className={styles.categoryTitle}>{title}</span>
      <span className={styles.categoryDescription}>{description}</span>
    </span>
  );
}

interface CategoryToggleProps extends CategoryTextProps {
  checked: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function CategoryToggle({ title, description, checked, onChange }: CategoryToggleProps) {
  return (
    <li>
      <label className={styles.category}>
        <CategoryText title={title} description={description} />
        <input
          type="checkbox"
          role="switch"
          className={styles.switch}
          checked={checked}
          onChange={onChange}
        />
      </label>
    </li>
  );
}
