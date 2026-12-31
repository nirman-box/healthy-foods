"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Order = { meal_id: string; status: string; name: string };
type Meal = { catalog_id: string; name: string };
type Payment = { plan_id: string; payment: string; email: string | null };
type Counts = {
  booked: number;
  cancelled: number | null;
  delivered: number;
  missing: string[];
  records: number;
};

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [metrics, setMetrics] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mealName, setMealName] = useState("millet bowl");
  const [slot, setSlot] = useState("2027-01-02T12:00:00Z");
  const [hours, setHours] = useState("24");

  async function load() {
    setMessage("Still working. Stay on this step.");
    const orderRes = await fetch("/api/admin/orders");
    const orderBody = await orderRes.json().catch(() => ({}));
    if (!orderRes.ok) {
      setMessage(
        typeof orderBody.detail === "string" ? orderBody.detail : "That did not finish. Try again.",
      );
      return;
    }
    setOrders(orderBody.orders ?? []);
    const mealBody = await fetch("/api/admin/meals").then((res) => res.json());
    setMeals(mealBody.meals ?? []);
    const countBody = await fetch("/api/admin/counts").then((res) => res.json());
    setCounts(countBody);
    const payBody = await fetch("/api/admin/payments").then((res) => res.json());
    setPayments(payBody.payments ?? []);
    setMessage(orderBody.message ?? mealBody.message ?? null);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createMeal() {
    const res = await fetch("/api/admin/meals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: mealName, slot }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : "That did not finish. Try again.");
      return;
    }
    await load();
  }

  async function removeMeal(catalogId: string) {
    const res = await fetch(`/api/admin/meals/${catalogId}/remove`, { method: "POST" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    await load();
    setMessage(body.message ?? "removed");
  }

  async function saveTimeline() {
    const res = await fetch("/api/admin/cancel-timeline", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hours: Number(hours) }),
    });
    if (!res.ok) {
      setMessage("That did not finish. Try again.");
      return;
    }
    setMessage(`Cancel timeline is ${hours} hours`);
  }

  async function slice() {
    const body = await fetch("/api/admin/metrics?status=booked").then((res) => res.json());
    setMetrics(`Booked slice: ${body.count}. Records kept: ${body.records_kept}`);
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Admin</h1>
        <h2 className="font-medium">Orders</h2>
        {orders.length === 0 ? <p>There are no orders yet.</p> : null}
        <ul>
          {orders.map((order) => (
            <li key={order.meal_id}>
              {order.name} · {order.status}
            </li>
          ))}
        </ul>
        {counts ? (
          <p>
            Counts booked {counts.booked}, cancelled {counts.cancelled ?? "missing"}, delivered{" "}
            {counts.delivered}. Records {counts.records}.
            {counts.missing?.length ? ` Missing: ${counts.missing.join(", ")}` : ""}
          </p>
        ) : null}
        <h2 className="mt-4 font-medium">Meals</h2>
        {meals.length === 0 ? <p>There are no meals yet.</p> : null}
        <ul>
          {meals.map((meal) => (
            <li key={meal.catalog_id}>
              {meal.name}{" "}
              <Button type="button" onClick={() => void removeMeal(meal.catalog_id)}>
                Remove meal
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid gap-2">
          <Label htmlFor="meal">Meal name</Label>
          <Input id="meal" value={mealName} onChange={(e) => setMealName(e.target.value)} />
          <Label htmlFor="slot">Slot</Label>
          <Input id="slot" value={slot} onChange={(e) => setSlot(e.target.value)} />
          <Button type="button" onClick={() => void createMeal()}>
            Create meal
          </Button>
        </div>
        <div className="mt-3 grid gap-2">
          <Label htmlFor="hours">Cancel timeline hours</Label>
          <Input id="hours" value={hours} onChange={(e) => setHours(e.target.value)} />
          <Button type="button" onClick={() => void saveTimeline()}>
            Save timeline
          </Button>
        </div>
        <h2 className="mt-4 font-medium">Payments</h2>
        <ul>
          {payments.map((payment) => (
            <li key={payment.plan_id}>
              {payment.email} · {payment.payment}
            </li>
          ))}
        </ul>
        <Button type="button" onClick={() => void slice()}>
          Slice booked
        </Button>
        {metrics ? <p>{metrics}</p> : null}
        {message ? <p className="mt-4 text-sm">{message}</p> : null}
      </Card>
    </main>
  );
}
