"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "./Button";

const DASHBOARD_URL = "/dashboard";

interface LoginFormProps {
  initialError?: string;
}

export function LoginForm({ initialError }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleGoogleSignIn() {
    setError("");
    await signIn("google", { redirectTo: DASHBOARD_URL });
  }

  async function handleCredentialsSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      redirectTo: DASHBOARD_URL,
    });

    setIsSubmitting(false);

    if (!result || result.error) {
      setError("E-mail ou senha inválidos.");
      return;
    }

    router.push(DASHBOARD_URL);
  }

  return (
    <div className="w-full max-w-sm mx-auto space-y-6">
      {error && (
        <p role="alert" className="text-sm text-center text-brand-burgundy bg-accent-pink rounded-lg py-2 px-4">
          {error}
        </p>
      )}

      <Button type="button" variant="secondary" onClick={handleGoogleSignIn}>
        Entrar com Google
      </Button>

      <div className="flex items-center gap-3 text-brand-sage text-sm">
        <span className="flex-1 h-px bg-brand-sage/30" />
        ou
        <span className="flex-1 h-px bg-brand-sage/30" />
      </div>

      <form onSubmit={handleCredentialsSignIn} className="space-y-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-brand-burgundy">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-lg border border-brand-sage/40 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-burgundy"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium text-brand-burgundy">
            Senha
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-brand-sage/40 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-burgundy"
          />
        </div>

        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </div>
  );
}
