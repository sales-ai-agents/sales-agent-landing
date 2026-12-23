"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Input, Label } from "@/components/ui";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialLoginButtons } from "@/components/auth/social-login-buttons";
import { buildSignInSchema, type SignInFormData } from "@/lib/schemas";
import { useApiErrorToast, useLogin } from "@/lib/hooks";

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
        router.replace("/dashboard");
      },
      onError: (error) => {
        showApiError(error, "auth");
      },
    });
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("signIn.title")}</h2>
        <p className="text-muted-foreground mt-2 text-lg">
          {t.rich("shared.noAccount", {
            link: (chunks) => (
              <Link href="/sign-up" className="text-primary font-medium hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{tCommon("fields.email")}</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"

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

        <div className="flex items-center justify-between">
          <label className="text-muted-foreground flex cursor-pointer items-center gap-2 text-sm select-none">
            <input
              type="checkbox"
              className="text-primary focus:ring-primary border-border h-4 w-4 rounded"
              defaultChecked
            />
            <span>{t("signIn.rememberMe")}</span>
          </label>
          <Link
            href="/forgot-password"
            className="text-primary text-sm font-medium hover:underline"
          >
            {t("signIn.forgotPassword")}
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={login.isPending}>
          {login.isPending ? t("signIn.submitting") : t("signIn.submit")}
        </Button>
      </form>

      <div className="mt-6">
        <SocialLoginButtons />
      </div>
    </div>
  );
}
