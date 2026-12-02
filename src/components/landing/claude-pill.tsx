import Link from "next/link";
import type { ClaudePillCopy } from "@/components/landing/copy/types";
import { Arrow } from "@/components/landing/typography";

interface ClaudePillProps {
  copy: ClaudePillCopy;
  href: string;
}

export function ClaudePill({ copy, href }: ClaudePillProps) {
  return (
    <Link className="claude-pill" href={href}>
      <span className="claude-pill-tag mono">{copy.tag}</span>
      <span className="claude-pill-text">
        <strong>{copy.title}</strong> {copy.text}
      </span>
      <span className="claude-pill-arrow" aria-hidden="true">
        <Arrow />
      </span>
    </Link>
  );
}
