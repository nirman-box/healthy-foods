"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { LoadingState, SkeletonBlock } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { homeForRole } from "@/lib/home";
import { fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type Plan = { name?: string; status?: string; diet?: string | null; skipped_week?: string | null };

const WEEKS = ["2026-W01", "2026-W02", "2026-W03", "2026-W04"];

export default function PlanPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [diet, setDiet] = useState("vegetarian");
  const [week, setWeek] = useState("2026-W01");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/plans");
    if (res.ok) setPlan(await res.json());
    else setPlan(null);
    setLoading(false);
  }

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        const home = homeForRole(body?.role);
        if (body?.role === "kitchen" || body?.role === "delivery") router.replace(home);
      })
      .catch(() => undefined);
    void load();
  }, [router]);

  async function start() {
    setSaving(true);
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/plans",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "repeating healthy-meal plan" }),
      },
      SAVE_WAIT_MS,
    );
    setSaving(false);
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setPlan(await res.json());
    setMessage(null);
  }

  async function pause() {
    const res = await fetch("/api/plans/pause", { method: "POST" });
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setPlan(await res.json());
    setMessage(null);
  }

  async function resume() {
    const res = await fetch("/api/plans/resume", { method: "POST" });
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setPlan(await res.json());
    setMessage(null);
  }

  async function saveDiet() {
    const res = await fetch("/api/plans/diet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ diet }),
    });
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setPlan(await res.json());
  }

  async function skip() {
    const res = await fetch("/api/plans/skip", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ week }),
    });
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setPlan(await res.json());
  }

  const paused = plan?.status === "paused";
  const hasPlan = Boolean(plan?.name);

  return (
    <AppShell title="Your plan">
      {loading ? (
        <Card className="space-y-3 shadow-[var(--shadow-card)]">
          <SkeletonBlock className="h-8 w-1/2" />
          <SkeletonBlock className="h-24 w-full" />
          <LoadingState label="Loading your plan." />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="overflow-hidden p-0 shadow-[var(--shadow-card)]">
            <div className="bg-brand px-6 py-8 text-white">
              <p className="text-sm font-semibold text-white/80">Repeating meal plan</p>
              <h2 className="mt-2 text-3xl font-extrabold">{plan?.name ?? "No plan yet"}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone={paused ? "warn" : "brand"}>{plan?.status ?? "not started"}</Badge>
                {plan?.diet ? <Badge>{plan.diet}</Badge> : null}
                {plan?.skipped_week ? <Badge tone="warn">Skipped {plan.skipped_week}</Badge> : null}
              </div>
              {plan ? (
                <p className="mt-4 text-sm text-white/90">
                  {plan.name} is {plan.status}
                  {plan.diet ? `. Diet: ${plan.diet}` : ""}
                  {plan.skipped_week ? `. Skipped ${plan.skipped_week}` : ""}
                </p>
              ) : (
                <p className="mt-4 text-sm text-white/90">
                  Start a plan to see this week&apos;s meals.
                </p>
              )}
            </div>
            <div className="space-y-6 p-6">
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => void start()} disabled={hasPlan || saving}>
                  Start plan
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void pause()}
                  disabled={!hasPlan || paused}
                >
                  Pause plan
                </Button>
                <Button type="button" onClick={() => void resume()} disabled={!paused}>
                  Resume plan
                </Button>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Diet profile</p>
                <div className="flex flex-wrap gap-2">
                  {["vegetarian", "vegan"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      disabled={!hasPlan}
                      className={`rounded-full px-3 py-2 text-sm font-semibold disabled:opacity-50 ${diet === option ? "bg-brand text-white" : "bg-muted"}`}
                      onClick={() => setDiet(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void saveDiet()}
                  disabled={!hasPlan}
                >
                  Save diet
                </Button>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Skip week</p>
                <div className="flex flex-wrap gap-2">
                  {WEEKS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      disabled={!hasPlan}
                      className={`rounded-full px-3 py-2 text-sm font-semibold disabled:opacity-50 ${week === option ? "bg-brand text-white" : "bg-muted"}`}
                      onClick={() => setWeek(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void skip()}
                  disabled={!hasPlan}
                >
                  Skip week
                </Button>
              </div>
              {saving ? <LoadingState label={MSG_11} /> : null}
              {message && !saving ? (
                <p className="text-sm font-semibold text-brand">{message}</p>
              ) : null}
            </div>
          </Card>
          <Card className="overflow-hidden p-0 shadow-[var(--shadow-card)]">
            <img src="/food/quinoa-salad.jpg" alt="" className="h-40 w-full object-cover" />
            <div className="space-y-3 p-5">
              <p className="text-sm font-semibold text-muted-foreground">This week</p>
              <h2 className="text-2xl font-extrabold">Book the next bowl</h2>
              <p className="text-sm text-muted-foreground">
                Open the menu, pick a slot, and the kitchen sees the booking.
              </p>
              <Button type="button" className="w-full" onClick={() => router.push("/meals")}>
                Open menu
              </Button>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
