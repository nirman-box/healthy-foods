"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Plan = { name?: string; status?: string; diet?: string | null; skipped_week?: string | null };

export default function PlanPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [diet, setDiet] = useState("vegetarian");
  const [week, setWeek] = useState("2026-W01");
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/plans");
    if (res.ok) setPlan(await res.json());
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
    setPlan(await res.json());
  }

  async function resume() {
    const res = await fetch("/api/plans/resume", { method: "POST" });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    setPlan(await res.json());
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

  return (
    <AppShell title="Your plan">
      <Card>
        {plan ? (
          <p>
            {plan.name} is {plan.status}
            {plan.diet ? `. Diet: ${plan.diet}` : ""}
            {plan.skipped_week ? `. Skipped ${plan.skipped_week}` : ""}
          </p>
        ) : (
          <p>No plan yet.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={() => void start()}>
            Start plan
          </Button>
          <Button type="button" onClick={() => void pause()}>
            Pause plan
          </Button>
          <Button type="button" variant="outline" onClick={() => void resume()}>
            Resume plan
          </Button>
        </div>
        <div className="mt-4 space-y-2">
          <Label htmlFor="diet">Diet profile</Label>
          <Input id="diet" value={diet} onChange={(e) => setDiet(e.target.value)} />
          <Button type="button" onClick={() => void saveDiet()}>
            Save diet
          </Button>
        </div>
        <div className="mt-4 space-y-2">
          <Label htmlFor="week">Skip week</Label>
          <Input id="week" value={week} onChange={(e) => setWeek(e.target.value)} />
          <Button type="button" onClick={() => void skip()}>
            Skip week
          </Button>
        </div>
        {message ? <p className="mt-4 text-sm text-warm">{message}</p> : null}
      </Card>
    </AppShell>
  );
}
