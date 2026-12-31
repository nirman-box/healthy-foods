"use client";
// Login page — the documented exception allowed to use plain fetch for
// POST /api/auth/* (no session exists yet). Everything else uses authFetch.
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homeForRole } from "@/lib/home";
import { useTranslation } from "@/lib/i18n";
import { waitForLogout } from "@/lib/session-gate";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { t } = useTranslation("auth");
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError("Sign-in did not succeed. You are not signed in. You can try signing in again.");
      return;
    }
    await waitForLogout();
    window.location.assign(params.get("next") ?? homeForRole(body.role));
  }

  return (
    <AuthFrame title={t("login.title")} subtitle="Sign in to your Healthy Foods account.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="email">{t("login.emailLabel")}</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="password">{t("login.passwordLabel")}</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" className="w-full" size="lg">
          {t("login.submit")}
        </Button>
      </form>
      <p className="mt-4 text-sm">
        <a className="font-semibold text-brand" href="/signup">
          Sign up
        </a>
      </p>
    </AuthFrame>
  );
}
