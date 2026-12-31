"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homeForRole } from "@/lib/home";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, role: "subscriber" }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError("Sign-up did not finish. Try again.");
      return;
    }
    router.push(homeForRole(body.role ?? "subscriber"));
  }

  return (
    <AuthFrame title="Sign up" subtitle="Create a subscriber account and start a repeating plan.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="password">Password</Label>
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
          Sign up
        </Button>
      </form>
      <p className="mt-4 text-sm">
        <a className="font-semibold text-brand" href="/login">
          Sign in
        </a>
      </p>
    </AuthFrame>
  );
}
