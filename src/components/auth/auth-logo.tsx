import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface AuthLogoProps {
  className?: string;
}

export const AuthLogo = ({ className }: AuthLogoProps) => (
  <Link
    href="/"
    prefetch={false}
    className={cn("flex w-fit items-center gap-3", className)}
    aria-label="Calls4U"
  >
    <Image src="/image/Logo.svg" alt="Calls4U" width={34} height={34} />
    <Image src="/image/calls4u.svg" alt="calls4u" width={90} height={21} />
  </Link>
);
