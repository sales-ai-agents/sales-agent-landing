import type { ReactNode } from "react";
import Link from "next/link";

/** Renderer for the `<link>` tag in rich messages like "No account? <link>Sign up</link>". */
export const authLink = (href: string) => {
  const AuthLink = (chunks: ReactNode) => (
    <Link href={href} className="text-primary font-medium hover:underline">
      {chunks}
    </Link>
  );
  return AuthLink;
};

interface AuthHeaderProps {
  title: string;
  switchPrompt: ReactNode;
}

export const AuthHeader = ({ title, switchPrompt }: AuthHeaderProps) => (
  <header className="mb-8">
    <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
    <p className="text-muted-foreground mt-3 text-sm">{switchPrompt}</p>
  </header>
);
