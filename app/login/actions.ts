"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/utils/supabase/env";

export type AuthState = { status: "idle" | "error" | "check-email"; message: string; email?: string };

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72, "Password is too long."),
});

/** Only allow same-site relative redirects. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

function notConfigured(): AuthState {
  return { status: "error", message: "Authentication isn't connected yet: add your Supabase URL and key to .env.local." };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Confirm your email first — check your inbox for the link."
        : "Incorrect email or password.";
    return { status: "error", message, email: parsed.data.email };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const h = await headers();
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${origin}/auth/confirm?next=/dashboard` },
  });
  if (error) return { status: "error", message: error.message, email: parsed.data.email };

  // Email confirmation disabled in the Supabase project: the user is signed in already.
  if (data.session) redirect(safeNext(formData.get("next")));
  return { status: "check-email", message: "Check your inbox to confirm your email, then sign in.", email: parsed.data.email };
}

const magicEmail = z.object({ email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")) });

/** Passwordless sign-in: emails a one-time link that lands on /auth/confirm. Creates the account if needed. */
export async function sendMagicLink(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();
  const parsed = magicEmail.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const h = await headers();
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const next = safeNext(formData.get("next"));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(next)}`, shouldCreateUser: true },
  });
  if (error) {
    const message = error.status === 429 ? "Too many requests — wait a minute before requesting another link." : error.message;
    return { status: "error", message, email: parsed.data.email };
  }
  return { status: "check-email", message: "Magic link sent.", email: parsed.data.email };
}

/** One-click sign-in to the shared demo workspace. Credentials stay server-side in DEMO_EMAIL / DEMO_PASSWORD. */
export async function signInDemo(formData: FormData) {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!isSupabaseConfigured || !email || !password) redirect("/login?error=demo");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("[signInDemo] sign-in failed", error.code, error.message);
    redirect("/login?error=demo");
  }
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
