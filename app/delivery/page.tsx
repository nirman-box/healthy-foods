"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { LoadingState, SkeletonBlock } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSlot } from "@/lib/menu";
import { fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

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
  const [loading, setLoading] = useState(true);
  const [dropsReady, setDropsReady] = useState(false);

  async function load() {
    setLoading(true);
    setDropsReady(false);
    setMessage(MSG_11);
    const res = await fetch("/api/meals");
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoading(false);
      setMessage(body.detail ?? MSG_12);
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
    setDropsReady(true);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function deliver(mealId: string) {
    setMessage(MSG_11);
    const res = await fetchWithin(`/api/meals/${mealId}/deliver`, { method: "POST" }, SAVE_WAIT_MS);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    await load();
  }

  return (
    <AppShell title="Ready drops">
      {loading ? (
        <div className="mb-4 space-y-3">
          <LoadingState label={MSG_11} />
          <Card className="space-y-3">
            <SkeletonBlock className="h-6 w-1/2" />
            <SkeletonBlock className="h-4 w-2/3" />
            <SkeletonBlock className="h-4 w-1/3" />
          </Card>
        </div>
      ) : null}
      {!loading && meals.length === 0 && message ? (
        <Card>
          <p className="font-semibold">{message}</p>
        </Card>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {!loading &&
          meals.map((meal) => {
            const drop = drops[meal.subscriber_id];
            return (
              <Card
                key={meal.meal_id}
                className="flex flex-col gap-3 shadow-[var(--shadow-card)] md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold capitalize">{meal.name}</h2>
                    <Badge tone={meal.status === "delivered" ? "ok" : "warn"}>{meal.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{formatSlot(meal.slot)}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    Order {meal.meal_id.slice(0, 8)}
                  </p>
                  <p className="mt-2 flex items-start gap-2 text-sm">
                    <MapPin size={16} className="mt-0.5 text-brand" />
                    {!dropsReady ? (
                      <SkeletonBlock className="h-4 w-48" />
                    ) : drop?.address ? (
                      <span>
                        {drop.address} · PIN {drop.pin}
                      </span>
                    ) : (
                      <span>Drop-off not saved · PIN —</span>
                    )}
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
      {message && meals.length > 0 && !loading ? <p className="mt-4 text-sm">{message}</p> : null}
    </AppShell>
  );
}
