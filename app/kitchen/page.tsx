"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LoadingState } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSlot, menuFor } from "@/lib/menu";
import { readScreenCache, writeScreenCache } from "@/lib/screen-cache";
import { armSlowNotice, fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type Meal = { meal_id: string; name: string; slot: string; status: string };

const CACHE_KEY = "kitchen-queue";

export default function KitchenPage() {
  const cached = readScreenCache<Meal[]>(CACHE_KEY);
  const [meals, setMeals] = useState<Meal[]>(cached ?? []);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);

  async function load() {
    const res = await fetch("/api/meals");
    if (res.status === 401) {
      window.location.assign("/login?next=/kitchen");
      return;
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoading(false);
      setMessage(body.detail ?? MSG_12);
      return;
    }
    const rows: Meal[] = body.meals ?? [];
    writeScreenCache(CACHE_KEY, rows);
    setMeals(rows);
    setMessage(rows.length ? null : (body.message ?? null));
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(mealId: string, action: string) {
    const clearSlow = armSlowNotice(() => setMessage(MSG_11));
    const res = await fetchWithin(
      `/api/meals/${mealId}/${action}`,
      { method: "POST" },
      SAVE_WAIT_MS,
    );
    clearSlow();
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    await load();
  }

  return (
    <AppShell title="Kitchen queue">
      {loading && meals.length === 0 ? <LoadingState label="Loading the kitchen queue." /> : null}
      {!loading && meals.length === 0 && message ? (
        <Card>
          <p className="font-semibold">{message}</p>
        </Card>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {meals.map((meal) => {
          const meta = menuFor(meal.name);
          return (
            <Card key={meal.meal_id} className="overflow-hidden p-0 shadow-[var(--shadow-card)]">
              <img src={meta.image} alt="" className="h-40 w-full object-cover md:h-48" />
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold capitalize tracking-tight">{meal.name}</h2>
                  <Badge tone={meal.status === "ready" ? "ok" : "warn"}>{meal.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{formatSlot(meal.slot)}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
