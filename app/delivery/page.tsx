"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSlot } from "@/lib/menu";

type Meal = {
  meal_id: string;
  name: string;
  slot: string;
  status: string;
  subscriber_id: string;
};

type Drop = { address?: string; pin?: string };

export default function DeliveryPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [drops, setDrops] = useState<Record<string, Drop>>({});
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setMessage("Still working. Stay on this step.");
    const res = await fetch("/api/meals");
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(body.detail ?? "That did not finish. Try again.");
      return;
    }
    const rows: Meal[] = body.meals ?? [];
    setMeals(rows);
    setMessage(rows.length ? null : (body.message ?? null));
    const next: Record<string, Drop> = {};
    await Promise.all(
      rows.map(async (meal) => {
        const dropRes = await fetch(`/api/drop-off/${meal.subscriber_id}`);
        if (dropRes.ok) next[meal.subscriber_id] = await dropRes.json();
      }),
    );
    setDrops(next);
  }

  useEffect(() => {
    void load();
  }, []);

  async function deliver(mealId: string) {
    const res = await fetch(`/api/meals/${mealId}/deliver`, { method: "POST" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : "That did not finish. Try again.");
      return;
    }
    await load();
  }

  return (
    <AppShell title="Ready drops">
      {meals.length === 0 && message ? (
        <Card>
          <p className="font-semibold">{message}</p>
        </Card>
      ) : null}
      <div className="space-y-4">
        {meals.map((meal) => {
          const drop = drops[meal.subscriber_id];
          return (
            <Card
              key={meal.meal_id}
              className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold capitalize">{meal.name}</h2>
                  <Badge tone={meal.status === "delivered" ? "ok" : "warn"}>{meal.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{formatSlot(meal.slot)}</p>
                <p className="mt-2 text-sm">
                  {drop?.address ?? "Drop-off not saved"} · PIN {drop?.pin ?? "—"}
                </p>
              </div>
              {meal.status === "ready" ? (
                <Button type="button" onClick={() => void deliver(meal.meal_id)}>
                  Mark delivered
                </Button>
              ) : null}
            </Card>
          );
        })}
      </div>
      {message && meals.length > 0 ? <p className="mt-4 text-sm">{message}</p> : null}
    </AppShell>
  );
}
