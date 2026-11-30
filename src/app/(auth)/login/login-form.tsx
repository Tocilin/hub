"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

import { login } from "./actions";
import type { LoginState } from "./schema";

const initialState: LoginState = {};

export function LoginForm({ notice }: { notice?: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);
  const error = state.error ?? notice;
  const describedBy = error ? "login-error" : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          // React resets the form after each submit; keep what was typed.
          defaultValue={state.email}
          autoComplete="username"
          inputMode="email"
          required
          autoFocus
          className="h-11"
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11"
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
        />
      </div>

      {error && (
        <p id="login-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
        {pending && <Spinner aria-hidden="true" role={undefined} aria-label={undefined} />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
