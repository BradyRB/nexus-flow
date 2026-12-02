"use client";

import { useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loginSchema,
  signupSchema,
  type LoginInput,
  type SignupInput,
} from "@/lib/validations";
import { googleSignInAction, loginAction, signupAction } from "@/server/actions";

export function AuthForm({ mode, error, callbackUrl }: { mode: "login" | "signup"; error?: string; callbackUrl?: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const isSignup = mode === "signup";
  const schema = isSignup ? signupSchema : loginSchema;
  const form = useForm<LoginInput | SignupInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    } as SignupInput,
  });

  function onSubmit(values: LoginInput | SignupInput) {
    setMessage(null);
    startTransition(async () => {
      const result = isSignup
        ? await signupAction(values as SignupInput, callbackUrl)
        : await loginAction(values as LoginInput, callbackUrl);

      if (!result.ok) {
        setMessage(result.message ?? "Something went wrong.");
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-medium text-blue-600">NexusFlow</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isSignup
            ? "Start planning projects and tasks with a clean delivery workspace."
            : "Log in to continue managing your project flow."}
        </p>
      </div>

      <form action={googleSignInAction} className="mt-6">
        {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}
        <GoogleSubmitButton />
      </form>

      {error ? (
        <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error === "OAuthAccountNotLinked"
            ? "An account already exists with this email. Sign in using your original method. Google accounts are not linked automatically."
            : error === "AccessDenied"
              ? "Google sign-in was denied. Use a Google account with a verified email and try again."
              : "Google sign-in could not be completed. Please try again or use your email and password."}
        </p>
      ) : null}

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-[0.04em] text-slate-400">
          Or use email
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {isSignup ? (
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" autoComplete="name" {...form.register("name")} />
            {"name" in form.formState.errors && form.formState.errors.name ? (
              <p className="text-sm text-red-600">
                {form.formState.errors.name.message}
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...form.register("email")}
          />
          {form.formState.errors.email ? (
            <p className="text-sm text-red-600">
              {form.formState.errors.email.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            {...form.register("password")}
          />
          {form.formState.errors.password ? (
            <p className="text-sm text-red-600">
              {form.formState.errors.password.message}
            </p>
          ) : null}
        </div>

        {message ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {message}
          </div>
        ) : null}

        <Button className="w-full" disabled={pending}>
          {pending ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {isSignup ? "Already have an account?" : "New to NexusFlow?"}{" "}
        <Link
          href={`${isSignup ? "/login" : "/signup"}${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

function GoogleSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="w-full" type="submit" variant="secondary" disabled={pending}>
      {pending ? "Opening Google..." : "Continue with Google"}
    </Button>
  );
}
