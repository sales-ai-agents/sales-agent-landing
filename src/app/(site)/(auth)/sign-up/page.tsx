"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { Button, Checkbox, Input, Label } from "@/components/ui";
import { AuthHeader, authLink } from "@/components/auth/auth-header";
import { LEGAL_LINK_TAGS } from "@/components/auth/legal-links";
import { PasswordHints } from "@/components/auth/password-hints";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { buildSignUpSchema, type SignUpFormData } from "@/lib/schemas";
import { useApiErrorToast, useEmailCode, useRegister } from "@/lib/hooks";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";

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
      marketingConsent: false,
    },
  });

  const passwordValue = watch("password", "");
  const isSubmitting = registerMutation.isPending || emailCode.isPending;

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
    <>
      <AuthHeader
        title={t("signUp.title")}
        switchPrompt={t.rich("signUp.haveAccount", { link: authLink("/sign-in") })}
      />

      <SocialSignIn consent={t.rich("signUp.consent", LEGAL_LINK_TAGS)} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t("signUp.nameLabel")}</Label>
          <Input
            id="name"
            autoComplete="name"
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
            autoComplete="email"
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
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder={t("signUp.passwordPlaceholder", { min: PASSWORD_MIN_LENGTH })}
            {...register("password")}
          />
          {errors.password && (
            <p role="alert" className="text-destructive text-sm">
              {errors.password.message}
            </p>
          )}
        </div>

        {passwordValue && <PasswordHints value={passwordValue} />}

        <Label
          htmlFor="marketing-consent"
          className="text-muted-foreground flex items-start gap-3 text-xs leading-relaxed font-normal"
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

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {isSubmitting ? t("signUp.submitting") : t("signUp.submit")}
        </Button>
      </form>
    </>
  );
}
