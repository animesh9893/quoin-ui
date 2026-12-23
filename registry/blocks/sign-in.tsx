"use client";

import { Alert, Button, Field, Input, Separator, Text } from "@animesh9893/quoin-react";
import { useState, type FormEvent, type ReactNode } from "react";

export interface SignInProps {
  title?: string;
  /** Throw an Error to show its message above the form. */
  onSubmit: (credentials: { email: string; password: string }) => Promise<void>;
  forgotPasswordHref: string;
  /** OAuth buttons, shown under the form. */
  providers?: ReactNode;
  footer?: ReactNode;
}

export function SignIn({ title = "Sign in", onSubmit, forgotPasswordHref, providers, footer }: SignInProps) {
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const next = {
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email like name@company.com",
      password: password ? undefined : "Enter your password",
    };
    setErrors(next);
    if (next.email || next.password) return;
    setPending(true);
    try {
      await onSubmit({ email, password });
    } catch (error) {
      setErrors({ form: error instanceof Error && error.message ? error.message : "Couldn't sign in. Try again." });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <Text as="h1" variant="title">
        {title}
      </Text>
      {errors.form && <Alert tone="destructive">{errors.form}</Alert>}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Email" error={errors.email}>
          <Input name="email" type="email" autoComplete="email" size="lg" />
        </Field>
        <Field label="Password" error={errors.password}>
          <Input name="password" type="password" autoComplete="current-password" size="lg" />
        </Field>
        <Button type="submit" size="lg" loading={pending}>
          Sign in
        </Button>
        <a
          href={forgotPasswordHref}
          className="self-center rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Forgot your password?
        </a>
      </form>
      {providers && (
        <>
          <Separator />
          <div className="flex flex-col gap-2">{providers}</div>
        </>
      )}
      {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  );
}
