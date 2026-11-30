"use client";

import { useActionState, useState } from "react";
import { CircleAlert, Eye, EyeOff, MailCheck, TriangleAlert } from "lucide-react";
import { Field, SubmitButton, inputClass } from "@/components/landing/FormControls";
import { DemoLoginButton } from "@/components/landing/DemoLoginButton";
import { sendMagicLink, signIn, signUp, type AuthState } from "./actions";

type Mode = "signin" | "signup" | "magic";

const MODE_LABEL: Record<Mode, string> = { signin: "Sign in", signup: "Sign up", magic: "Magic link" };
const initial: AuthState = { status: "idle", message: "" };

export function LoginForm({
  next,
  initialMode,
  configured,
  confirmError,
  demoError,
}: {
  next: string;
  initialMode: Mode;
  configured: boolean;
  confirmError: boolean;
  demoError: boolean;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  return (
    <>
      <h1 className="display text-3xl text-ink">{mode === "signup" ? "Create your workspace" : "Welcome back"}</h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        {mode === "signup"
          ? "Start a 30-day trial with all twelve Veridian One apps."
          : mode === "magic"
            ? "We'll email you a one-time sign-in link — no password needed."
            : "Sign in to your Veridian One workspace."}
      </p>

      <div role="tablist" aria-label="Authentication mode" className="mt-8 grid grid-cols-3 rounded-brand border border-stone bg-white p-1">
        {(["signin", "signup", "magic"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`h-9 rounded-lg text-sm font-semibold transition-colors ${mode === m ? "bg-pine text-alabaster" : "text-ink-muted hover:text-ink"}`}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
      </div>

      {!configured && (
        <p className="mt-6 flex gap-2 rounded-brand border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Supabase isn&apos;t configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.
        </p>
      )}
      {confirmError && (
        <p className="mt-6 flex gap-2 rounded-brand border border-terracotta/30 bg-terracotta-50 p-3 text-sm text-terracotta-hover">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          That confirmation link is invalid or has expired. Sign up again to get a new one.
        </p>
      )}

      {demoError && (
        <p className="mt-6 flex gap-2 rounded-brand border border-terracotta/30 bg-terracotta-50 p-3 text-sm text-terracotta-hover">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          The demo workspace isn&apos;t available right now. Sign in or create an account instead.
        </p>
      )}

      <div className="mt-6">
        <DemoLoginButton next={next} />
        <p className="mt-2 text-center text-xs text-ink-subtle">No sign-up needed. Explore a sample enterprise workspace.</p>
      </div>

      <div className="mt-6 flex items-center gap-3 text-xs text-ink-subtle" aria-hidden>
        <span className="h-px flex-1 bg-stone" />
        or use your account
        <span className="h-px flex-1 bg-stone" />
      </div>

      {/* Keyed by mode so switching tabs gives each form fresh action state. */}
      {mode === "magic" ? <MagicLinkForm next={next} /> : <AuthForm key={mode} mode={mode} next={next} />}
    </>
  );
}

function MagicLinkForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(sendMagicLink, initial);

  if (state.status === "check-email") {
    return (
      <div role="status" className="mt-8 rounded-brand border border-pine/20 bg-pine-50 p-5 text-sm text-pine">
        <MailCheck className="size-6" aria-hidden />
        <p className="mt-3 font-semibold">Check your inbox</p>
        <p className="mt-1 text-pine/80">
          We sent a sign-in link to <strong>{state.email}</strong>. It expires in one hour and works once.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      <input type="hidden" name="next" value={next} />
      <Field id="magic-email" label="Work email">
        <input id="magic-email" name="email" type="email" required autoComplete="email" defaultValue={state.email} placeholder="you@company.com" className={inputClass} />
      </Field>
      {state.status === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-brand border border-terracotta/30 bg-terracotta-50 px-3 py-2.5 text-sm text-terracotta-hover">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.message}
        </p>
      )}
      <SubmitButton pendingLabel="Sending link…" className="mt-2 w-full">
        Email me a sign-in link
      </SubmitButton>
    </form>
  );
}

function AuthForm({ mode, next }: { mode: Exclude<Mode, "magic">; next: string }) {
  const [state, formAction] = useActionState(mode === "signin" ? signIn : signUp, initial);
  const [showPassword, setShowPassword] = useState(false);

  if (state.status === "check-email") {
    return (
      <div role="status" className="mt-8 rounded-brand border border-pine/20 bg-pine-50 p-5 text-sm text-pine">
        <MailCheck className="size-6" aria-hidden />
        <p className="mt-3 font-semibold">Confirm your email</p>
        <p className="mt-1 text-pine/80">
          We sent a confirmation link to <strong>{state.email}</strong>. Open it to activate your workspace.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      <input type="hidden" name="next" value={next} />
      <Field id="email" label="Work email">
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          placeholder="you@company.com"
          className={inputClass}
        />
      </Field>
      <Field id="password" label="Password">
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
            className={`${inputClass} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      {state.status === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-brand border border-terracotta/30 bg-terracotta-50 px-3 py-2.5 text-sm text-terracotta-hover">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.message}
        </p>
      )}

      <SubmitButton pendingLabel={mode === "signin" ? "Signing in…" : "Creating workspace…"} className="mt-2 w-full">
        {mode === "signin" ? "Sign in" : "Create account"}
      </SubmitButton>
    </form>
  );
}
