"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSlot, menuFor } from "@/lib/menu";
import { fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type Meal = { meal_id: string; name: string; slot: string; status: string };

export default function KitchenPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setMessage("Still working. Stay on this step.");
    const res = await fetch("/api/meals");
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(body.detail ?? "That did not finish. Try again.");
      return;
    }
    setMeals(body.meals ?? []);
    setMessage(body.meals?.length ? null : (body.message ?? null));
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(mealId: string, action: string) {
    setMessage(MSG_11);
    const res = await fetchWithin(
      `/api/meals/${mealId}/${action}`,
      { method: "POST" },
      SAVE_WAIT_MS,
    );
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    await load();
  }

  return (
    <AppShell title="Kitchen queue">
      {meals.length === 0 && message ? (
        <Card>
          <p className="font-semibold">{message}</p>
        </Card>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {meals.map((meal) => {
          const meta = menuFor(meal.name);
          return (
            <Card key={meal.meal_id} className="overflow-hidden p-0">
              <img src={meta.image} alt="" className="h-36 w-full object-cover" />
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold capitalize">{meal.name}</h2>
                  <Badge tone={meal.status === "ready" ? "ok" : "warn"}>{meal.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{formatSlot(meal.slot)}</p>
                <p className="text-xs font-semibold text-muted-foreground">
                  Order {meal.meal_id.slice(0, 8)}
                </p>
                {meal.status === "booked" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => void act(meal.meal_id, "ready")}>
                      Mark ready
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void act(meal.meal_id, "kitchen-cancel")}
                    >
                      Kitchen cancel
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-brand">Ready for delivery</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      {message && meals.length > 0 ? <p className="mt-4 text-sm">{message}</p> : null}
    </AppShell>
  );
}
