"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button, Input, Label } from "@/components/ui";
import { AuthHeader, authLink } from "@/components/auth/auth-header";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { buildSignInSchema, type SignInFormData } from "@/lib/schemas";
import { useApiErrorToast, useLogin } from "@/lib/hooks";
import { DASHBOARD_HOME_ROUTE } from "@/lib/routes";

export default function SignInPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const showApiError = useApiErrorToast();
  const login = useLogin();

  const schema = useMemo(() => buildSignInSchema(tValidation), [tValidation]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: SignInFormData): void => {
    login.mutate(data, {
      onSuccess: () => {
        toast.success(t("shared.signInSuccess"));
        router.replace(DASHBOARD_HOME_ROUTE);
      },
      onError: (error) => {
        showApiError(error, "auth");
      },
    });
  };

  return (
    <>
      <AuthHeader
        title={t("signIn.title")}
        switchPrompt={t.rich("shared.noAccount", { link: authLink("/sign-up") })}
      />

      <SocialSignIn />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">{tCommon("fields.password")}</Label>
            <Link
              href="/forgot-password"
              className="text-primary text-sm font-medium hover:underline"
            >
              {t("signIn.forgotPassword")}
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="******************"
            {...register("password")}
          />
          {errors.password && (
            <p role="alert" className="text-destructive text-sm">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={login.isPending}>
          {login.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {login.isPending ? t("signIn.submitting") : t("signIn.submit")}
        </Button>
      </form>
    </>
  );
}
