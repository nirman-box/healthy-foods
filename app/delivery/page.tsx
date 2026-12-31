"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { LoadingState, SkeletonBlock } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSlot, menuFor } from "@/lib/menu";
import { readScreenCache, writeScreenCache } from "@/lib/screen-cache";
import { armSlowNotice, fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type Meal = {
  meal_id: string;
  name: string;
  slot: string;
  status: string;
  subscriber_id: string;
};

type Drop = { address?: string; pin?: string };

type DeliveryCache = { meals: Meal[]; drops: Record<string, Drop> };

const CACHE_KEY = "delivery-drops";

export default function DeliveryPage() {
  const cached = readScreenCache<DeliveryCache>(CACHE_KEY);
  const [meals, setMeals] = useState<Meal[]>(cached?.meals ?? []);
  const [drops, setDrops] = useState<Record<string, Drop>>(cached?.drops ?? {});
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);
  const [dropsReady, setDropsReady] = useState(Boolean(cached));

  async function load() {
    const res = await fetch("/api/meals");
    if (res.status === 401) {
      window.location.assign("/login?next=/delivery");
      return;
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoading(false);
      setMessage(body.detail ?? MSG_12);
      return;
    }
    const rows: Meal[] = body.meals ?? [];
    setMeals(rows);
    setMessage(rows.length ? null : (body.message ?? null));
    setLoading(false);
    const next: Record<string, Drop> = {};
    await Promise.all(
      rows.map(async (meal) => {
        const dropRes = await fetch(`/api/drop-off/${meal.subscriber_id}`, {
          signal: AbortSignal.timeout(5000),
        }).catch(() => null);
        if (dropRes?.ok) {
          const drop = (await dropRes.json()) as Drop;
          next[meal.subscriber_id] = drop;
          setDrops((current) => ({ ...current, [meal.subscriber_id]: drop }));
        }
      }),
    );
    setDrops((current) => {
      const merged = { ...current, ...next };
      writeScreenCache(CACHE_KEY, { meals: rows, drops: merged });
      return merged;
    });
    setDropsReady(true);
  }

  useEffect(() => {
    void load();
  }, []);

  async function deliver(mealId: string) {
    const clearSlow = armSlowNotice(() => setMessage(MSG_11));
    const res = await fetchWithin(`/api/meals/${mealId}/deliver`, { method: "POST" }, SAVE_WAIT_MS);
    clearSlow();
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    await load();
  }

  return (
    <AppShell title="Ready drops">
      {loading && meals.length === 0 ? (
        <div className="mb-4 space-y-3">
          <LoadingState label="Loading ready drops." />
          <Card className="space-y-3 p-5">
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
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        {meals.map((meal) => {
          const drop = drops[meal.subscriber_id];
          const meta = menuFor(meal.name);
          return (
            <Card
              key={meal.meal_id}
              className="flex flex-col gap-0 overflow-hidden p-0 shadow-[var(--shadow-card)] md:flex-row md:items-stretch"
            >
              <div className="h-40 w-full shrink-0 overflow-hidden md:h-40 md:w-40 md:self-stretch">
                <img src={meta.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:py-6">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold capitalize tracking-tight md:text-[1.35rem]">
                      {meal.name}
                    </h2>
                    <Badge tone={meal.status === "delivered" ? "ok" : "warn"}>{meal.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{formatSlot(meal.slot)}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Order {meal.meal_id.slice(0, 8)}
                  </p>
                  <div className="mt-3 flex items-start gap-2 text-sm">
                    <MapPin size={16} className="mt-0.5 text-brand" />
                    {!drop?.address && !dropsReady ? (
                      <SkeletonBlock className="h-4 w-48" />
                    ) : drop?.address ? (
                      <span>
                        {drop.address} · PIN {drop.pin}
                      </span>
                    ) : (
                      <span>Drop-off not saved · PIN —</span>
                    )}
                  </div>
                </div>
                {meal.status === "ready" ? (
                  <Button type="button" onClick={() => void deliver(meal.meal_id)}>
                    Mark delivered
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>
      {message && meals.length > 0 && !loading ? <p className="mt-4 text-sm">{message}</p> : null}
    </AppShell>
  );
}
