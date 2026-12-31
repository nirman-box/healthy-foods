"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Plan = { name?: string; status?: string; diet?: string | null; skipped_week?: string | null };

const WEEKS = ["2026-W01", "2026-W02", "2026-W03", "2026-W04"];

export default function PlanPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [diet, setDiet] = useState("vegetarian");
  const [week, setWeek] = useState("2026-W01");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/plans");
    if (res.ok) setPlan(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function start() {
    setMessage("Still working. Stay on this step.");
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "repeating healthy-meal plan" }),
    });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    setPlan(await res.json());
    setMessage(null);
  }

  async function pause() {
    const res = await fetch("/api/plans/pause", { method: "POST" });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    const body = await res.json();
    setPlan(body);
    setMessage(null);
  }

  async function resume() {
    const res = await fetch("/api/plans/resume", { method: "POST" });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    const body = await res.json();
    setPlan(body);
    setMessage(null);
  }

  async function saveDiet() {
    const res = await fetch("/api/plans/diet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ diet }),
    });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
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
      setMessage("That did not finish. Try again.");
      return;
    }
    setPlan(await res.json());
  }

  const paused = plan?.status === "paused";

  return (
    <AppShell title="Your plan">
      {loading ? <p className="text-sm text-muted-foreground">Loading your plan.</p> : null}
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
            <Button type="button" onClick={() => void start()}>
              Start plan
            </Button>
            <Button type="button" variant="outline" onClick={() => void pause()} disabled={paused}>
              Pause plan
            </Button>
            <Button type="button" onClick={() => void resume()} disabled={!paused}>
              Resume plan
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="diet">Diet profile</Label>
            <div className="flex flex-wrap gap-2">
              {["vegetarian", "vegan"].map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-full px-3 py-2 text-sm font-semibold ${diet === option ? "bg-brand text-white" : "bg-muted"}`}
                  onClick={() => setDiet(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <Input id="diet" value={diet} onChange={(e) => setDiet(e.target.value)} />
            <Button type="button" variant="outline" onClick={() => void saveDiet()}>
              Save diet
            </Button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="week">Skip week</Label>
            <div className="flex flex-wrap gap-2">
              {WEEKS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-full px-3 py-2 text-sm font-semibold ${week === option ? "bg-brand text-white" : "bg-muted"}`}
                  onClick={() => setWeek(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <Input id="week" value={week} onChange={(e) => setWeek(e.target.value)} />
            <Button type="button" variant="outline" onClick={() => void skip()}>
              Skip week
            </Button>
          </div>
          {message ? <p className="text-sm font-semibold text-brand">{message}</p> : null}
        </div>
      </Card>
    </AppShell>
  );
}
