"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { Button, Checkbox, Input, Label } from "@/components/ui";
import { PasswordHints } from "@/components/auth/password-hints";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialLoginButtons } from "@/components/auth/social-login-buttons";
import { buildSignUpSchema, type SignUpFormData } from "@/lib/schemas";
import { LEGAL_PAGES } from "@/lib/constants";
import { legalPath } from "@/lib/i18n/paths";
import { useApiErrorToast, useEmailCode, useRegister } from "@/lib/hooks";

interface LegalLinkProps {
  href: string;
  children: ReactNode;
}

const LegalLink = ({ href, children }: LegalLinkProps) => {
  const locale = useLocale();
  return (
    <Link href={legalPath(locale, href)} className="text-primary hover:underline">
      {children}
    </Link>
  );
};

export default function SignUpPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const showApiError = useApiErrorToast();
  const registerMutation = useRegister();
  const emailCode = useEmailCode();

  const schema = useMemo(() => buildSignUpSchema(tValidation), [tValidation]);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      termsAccepted: false,
      marketingConsent: false,
    },
  });

  const passwordValue = watch("password", "");

  const onSubmit = (data: SignUpFormData): void => {
    registerMutation.mutate(
      {
        email: data.email,
        password: data.password,
        name: data.name,
        marketing_consent: data.marketingConsent,
      },
      {
        onSuccess: () => {
          emailCode.mutate(undefined, {
            onSuccess: () => router.replace("/email-confirm"),
            onError: () => router.replace("/email-confirm"),
          });
        },
        onError: (error) => {
          showApiError(error, "auth");
        },
      }
    );
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("signUp.title")}</h2>
        <p className="text-muted-foreground mt-2 text-lg">
          {t.rich("signUp.haveAccount", {
            link: (chunks) => (
              <Link href="/sign-in" className="text-primary font-medium hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t("signUp.nameLabel")}</Label>
          <Input
            id="name"
            placeholder={t("signUp.namePlaceholder")}

            {...register("name")}
          />
          {errors.name && (
            <p role="alert" className="text-destructive text-sm">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{tCommon("fields.email")}</Label>
          <Input
            id="email"
            type="email"
            placeholder={t("shared.emailPlaceholder")}

            {...register("email")}
          />
          {errors.email && (
            <p role="alert" className="text-destructive text-sm">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{tCommon("fields.password")}</Label>
          <PasswordInput id="password" placeholder="******************" {...register("password")} />
          {errors.password && (
            <p role="alert" className="text-destructive text-sm">
              {errors.password.message}
            </p>
          )}
        </div>

        <PasswordHints value={passwordValue} />

        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="terms-accepted"
              className="group/field-label text-muted-foreground flex items-start gap-3 text-xs leading-relaxed font-normal"
            >
              <Controller
                control={control}
                name="termsAccepted"
                render={({ field }) => (
                  <Checkbox
                    id="terms-accepted"
                    className="mt-0.5"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked)}
                    aria-invalid={errors.termsAccepted ? true : undefined}
                  />
                )}
              />
              <span>
                {t.rich("signUp.termsConsent", {
                  offer: (chunks) => <LegalLink href={LEGAL_PAGES.offer.href}>{chunks}</LegalLink>,
                  serviceTerms: (chunks) => (
                    <LegalLink href={LEGAL_PAGES.serviceTerms.href}>{chunks}</LegalLink>
                  ),
                  privacyPolicy: (chunks) => (
                    <LegalLink href={LEGAL_PAGES.privacyPolicy.href}>{chunks}</LegalLink>
                  ),
                  cookiePolicy: (chunks) => (
                    <LegalLink href={LEGAL_PAGES.cookiePolicy.href}>{chunks}</LegalLink>
                  ),
                })}
              </span>
            </Label>
            {errors.termsAccepted && (
              <p role="alert" className="text-destructive text-sm">
                {errors.termsAccepted.message}
              </p>
            )}
          </div>

          <Label
            htmlFor="marketing-consent"
            className="group/field-label text-muted-foreground flex items-start gap-3 text-xs leading-relaxed font-normal"
          >
            <Controller
              control={control}
              name="marketingConsent"
              render={({ field }) => (
                <Checkbox
                  id="marketing-consent"
                  className="mt-0.5"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                />
              )}
            />
            <span>{t("signUp.marketingConsent")}</span>
          </Label>
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={registerMutation.isPending || emailCode.isPending}
        >
          {registerMutation.isPending || emailCode.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("signUp.submitting")}
            </>
          ) : (
            t("signUp.submit")
          )}
        </Button>
      </form>

      <div className="mt-6">
        <SocialLoginButtons />
      </div>
    </div>
  );
}
