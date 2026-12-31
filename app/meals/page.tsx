"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { LoadingState, SkeletonBlock } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uniqueCatalog } from "@/lib/catalog";
import { formatSlot, menuFor } from "@/lib/menu";
import { fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type CatalogMeal = {
  catalog_id: string;
  name: string;
  slot: string;
  kcal?: number | null;
  price?: number | null;
  tag?: string | null;
  image?: string | null;
};
type Meal = {
  meal_id: string;
  name: string;
  slot: string;
  status: string;
  missed?: boolean;
  counts_pending?: boolean;
};

export default function MealsPage() {
  const [catalog, setCatalog] = useState<CatalogMeal[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [catalogId, setCatalogId] = useState("");
  const [slot, setSlot] = useState("");
  const [address, setAddress] = useState("12 Lake Road");
  const [pin, setPin] = useState("12.97,77.59");
  const [loading, setLoading] = useState(true);
  const [savingDrop, setSavingDrop] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  async function load() {
    const [mealRes, catalogRes] = await Promise.all([fetch("/api/meals"), fetch("/api/catalog")]);
    const mealBody = await mealRes.json().catch(() => ({}));
    const catalogBody = await catalogRes.json().catch(() => ({}));
    setLoading(false);
    if (!mealRes.ok) {
      setMessage(mealBody.detail ?? MSG_12);
      return;
    }
    setMeals(mealBody.meals ?? []);
    setCatalog(uniqueCatalog(catalogBody.meals ?? []));
    setMessage(mealBody.message ?? null);
  }

  useEffect(() => {
    void load();
  }, []);

  async function book(nextCatalog = catalogId, nextSlot = slot, mealName = "") {
    setBookingId(nextCatalog);
    setConfirmation(null);
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/meals",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ catalog_id: nextCatalog, slot: nextSlot }),
      },
      SAVE_WAIT_MS,
    );
    const body = await res.json().catch(() => ({}));
    setBookingId(null);
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    const bookedName = body.name ?? mealName;
    const mealRes = await fetch("/api/meals");
    const mealBody = await mealRes.json().catch(() => ({}));
    if (mealRes.ok) setMeals(mealBody.meals ?? []);
    setMessage(null);
    setConfirmation(`${bookedName} is booked. It is in your bookings.`);
  }

  async function cancel(mealId: string) {
    const res = await fetch(`/api/meals/${mealId}/cancel`, { method: "POST" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : MSG_12);
      return;
    }
    setConfirmation(null);
    await load();
  }

  async function saveDropOff() {
    setSavingDrop(true);
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/drop-off",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address, pin }),
      },
      SAVE_WAIT_MS,
    );
    setSavingDrop(false);
    if (!res.ok) {
      setMessage(MSG_12);
      return;
    }
    setMessage(`Drop-off saved: ${address} ${pin}`);
  }

  return (
    <AppShell title="Today's menu">
      {loading ? (
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <Card className="space-y-3">
            <SkeletonBlock className="h-40 w-full" />
            <SkeletonBlock className="h-6 w-2/3" />
            <LoadingState label="Loading the menu." />
          </Card>
        </div>
      ) : null}
      {catalog.length === 0 && !loading ? (
        <Card className="mb-6">
          <p className="font-semibold">No meals on the menu yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check again when the kitchen publishes today&apos;s bowls.
          </p>
        </Card>
      ) : null}
      {confirmation ? (
        <p
          className="mb-4 rounded-2xl bg-brand-muted px-4 py-3 text-sm font-semibold text-brand"
          role="status"
        >
          {confirmation}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
        {catalog.map((item) => {
          const meta = menuFor(item.name, item);
          const selected = catalogId === item.catalog_id;
          return (
            <Card key={item.catalog_id} className="overflow-hidden p-0 shadow-[var(--shadow-card)]">
              <img src={meta.image} alt={item.name} className="h-44 w-full object-cover md:h-52" />
              <div className="space-y-3 p-4 md:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold capitalize tracking-tight md:text-[1.35rem]">
                      {item.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {meta.kcal} kcal · {meta.price}
                    </p>
                  </div>
                  <Badge tone="ok">{meta.tag}</Badge>
                </div>
                <button
                  type="button"
                  className={`rounded-full px-3 py-2 text-sm font-semibold ${selected ? "bg-brand text-white" : "bg-muted"}`}
                  onClick={() => {
                    setCatalogId(item.catalog_id);
                    setSlot(item.slot);
                  }}
                >
                  {formatSlot(item.slot)}
                </button>
                <Button
                  type="button"
                  className="w-full"
                  disabled={bookingId === item.catalog_id}
                  onClick={() => {
                    setCatalogId(item.catalog_id);
                    setSlot(item.slot);
                    void book(item.catalog_id, item.slot, item.name);
                  }}
                >
                  Book meal
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6 shadow-[var(--shadow-card)]">
        <h2 className="text-lg font-bold">Your bookings</h2>
        {meals.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No meals booked yet.</p>
        ) : null}
        <ul className="mt-3 space-y-3">
          {meals.map((meal) => (
            <li
              key={meal.meal_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3"
            >
              <div>
                <p className="font-semibold capitalize">{meal.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatSlot(meal.slot)} · {meal.status}
                  {meal.missed ? " · missed" : ""}
                  {meal.counts_pending ? " · count pending" : ""}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={() => void cancel(meal.meal_id)}>
                Cancel
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6 space-y-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2">
          <MapPin size={18} className="text-brand" />
          <h2 className="text-lg font-bold">Drop-off</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          The delivery list uses this address and pin for the meals you book.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="address">Drop-off address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pin">Pin</Label>
            <Input id="pin" value={pin} onChange={(e) => setPin(e.target.value)} />
          </div>
        </div>
        <Button type="button" onClick={() => void saveDropOff()} disabled={savingDrop}>
          Save drop-off
        </Button>
        {savingDrop ? <LoadingState label={MSG_11} /> : null}
      </Card>
      {message && !savingDrop ? <p className="mt-4 text-sm font-semibold">{message}</p> : null}
    </AppShell>
  );
}
