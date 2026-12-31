"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Meal = {
  meal_id: string;
  name: string;
  slot: string;
  status: string;
  missed?: boolean;
  counts_pending?: boolean;
};

export default function MealsPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [catalogId, setCatalogId] = useState("");
  const [slot, setSlot] = useState("");
  const [address, setAddress] = useState("12 Lake Road");
  const [pin, setPin] = useState("12.97,77.59");

  async function load() {
    setMessage("Still working. Stay on this step.");
    const res = await fetch("/api/meals");
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(body.detail ?? "That did not finish. Try again.");
      return;
    }
    setMeals(body.meals ?? []);
    setMessage(body.message ?? null);
  }

  useEffect(() => {
    void load();
  }, []);

  async function book() {
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ catalog_id: catalogId, slot }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : "That did not finish. Try again.");
      return;
    }
    await load();
  }

  async function act(mealId: string, action: string) {
    const res = await fetch(`/api/meals/${mealId}/${action}`, { method: "POST" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : "That did not finish. Try again.");
      return;
    }
    await load();
  }

  async function saveDropOff() {
    const res = await fetch("/api/drop-off", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address, pin }),
    });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    setMessage(`Drop-off saved: ${address} ${pin}`);
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Meals</h1>
        <div className="mb-4 grid gap-2">
          <Label htmlFor="catalog">Meal id</Label>
          <Input id="catalog" value={catalogId} onChange={(e) => setCatalogId(e.target.value)} />
          <Label htmlFor="slot">Slot</Label>
          <Input id="slot" value={slot} onChange={(e) => setSlot(e.target.value)} />
          <Button type="button" onClick={() => void book()}>
            Book meal
          </Button>
        </div>
        <ul className="space-y-3">
          {meals.map((meal) => (
            <li key={meal.meal_id} className="rounded border p-3">
              <p>
                {meal.name} · {meal.slot} · {meal.status}
                {meal.missed ? " · missed" : ""}
                {meal.counts_pending ? " · count pending" : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" onClick={() => void act(meal.meal_id, "cancel")}>
                  Cancel
                </Button>
                <Button type="button" onClick={() => void act(meal.meal_id, "ready")}>
                  Mark ready
                </Button>
                <Button type="button" onClick={() => void act(meal.meal_id, "kitchen-cancel")}>
                  Kitchen cancel
                </Button>
                <Button type="button" onClick={() => void act(meal.meal_id, "deliver")}>
                  Mark delivered
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2">
          <Label htmlFor="address">Drop-off address</Label>
          <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <Label htmlFor="pin">Pin</Label>
          <Input id="pin" value={pin} onChange={(e) => setPin(e.target.value)} />
          <Button type="button" onClick={() => void saveDropOff()}>
            Save drop-off
          </Button>
        </div>
        {message ? <p className="mt-4 text-sm">{message}</p> : null}
      </Card>
    </main>
  );
}
