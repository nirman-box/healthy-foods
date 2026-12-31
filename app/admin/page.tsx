"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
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

const TABS = ["Meals", "Orders", "Payments", "Team", "Settings"] as const;

export default function AdminPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [metrics, setMetrics] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mealName, setMealName] = useState("millet bowl");
  const [slot, setSlot] = useState("2027-01-02T12:00:00Z");
  const [hours, setHours] = useState("24");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState("kitchen");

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
    setMessage(orderBody.message ?? null);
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
    setMeals((current) =>
      current.some((meal) => meal.catalog_id === body.catalog_id) ? current : [...current, body],
    );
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

  async function addUser() {
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: userPassword, role: userRole }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(typeof body.detail === "string" ? body.detail : "That did not finish. Try again.");
      return;
    }
    setMessage(`Added ${body.email} as ${body.role}`);
  }

  async function slice() {
    const body = await fetch("/api/admin/metrics?status=booked").then((res) => res.json());
    setMetrics(`Booked slice: ${body.count}. Records kept: ${body.records_kept}`);
  }

  return (
    <AppShell title="Admin">
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        {[
          ["Booked", counts?.booked ?? "—"],
          ["Delivered", counts?.delivered ?? "—"],
          ["Orders", orders.length],
          ["Records", counts?.records ?? "—"],
        ].map(([label, value]) => (
          <Card key={String(label)} className="p-4">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-extrabold">{value}</p>
          </Card>
        ))}
      </div>
      {counts ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Counts booked {counts.booked}, cancelled {counts.cancelled ?? "missing"}, delivered{" "}
          {counts.delivered}. Records {counts.records}.
          {counts.missing?.length ? ` Missing: ${counts.missing.join(", ")}` : ""}
        </p>
      ) : null}
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === item ? "bg-brand text-white" : "bg-surface"}`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Orders" ? (
        <Card>
          <h2 className="text-lg font-bold">Orders</h2>
          {orders.length === 0 ? <p>There are no orders yet.</p> : null}
          <ul className="mt-3 space-y-2">
            {orders.map((order) => (
              <li key={order.meal_id} className="rounded-xl bg-muted px-3 py-2">
                {order.name} · {order.status}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === "Meals" ? (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Meals</h2>
          {meals.length === 0 ? <p>There are no meals yet.</p> : null}
          <ul className="space-y-2">
            {meals.map((meal) => (
              <li key={meal.catalog_id} className="flex items-center justify-between gap-3">
                <span className="capitalize">{meal.name}</span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void removeMeal(meal.catalog_id)}
                >
                  Remove meal
                </Button>
              </li>
            ))}
          </ul>
          <Label htmlFor="meal">Meal name</Label>
          <Input id="meal" value={mealName} onChange={(e) => setMealName(e.target.value)} />
          <Label htmlFor="slot">Slot</Label>
          <Input id="slot" value={slot} onChange={(e) => setSlot(e.target.value)} />
          <Button type="button" onClick={() => void createMeal()}>
            Create meal
          </Button>
        </Card>
      ) : null}

      {tab === "Payments" ? (
        <Card>
          <h2 className="text-lg font-bold">Payments</h2>
          <ul className="mt-3 space-y-2">
            {payments.map((payment) => (
              <li key={payment.plan_id}>
                {payment.email} · {payment.payment}
              </li>
            ))}
          </ul>
          <Button type="button" className="mt-4" onClick={() => void slice()}>
            Slice booked
          </Button>
          {metrics ? <p className="mt-2">{metrics}</p> : null}
        </Card>
      ) : null}

      {tab === "Team" ? (
        <Card className="grid gap-2">
          <h2 className="text-lg font-bold">Add kitchen or delivery account</h2>
          <Label htmlFor="user-email">Account email</Label>
          <Input id="user-email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />
          <Label htmlFor="user-password">Account password</Label>
          <Input
            id="user-password"
            type="password"
            value={userPassword}
            onChange={(e) => setUserPassword(e.target.value)}
          />
          <Label htmlFor="user-role">Role</Label>
          <select
            id="user-role"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
          >
            <option value="kitchen">kitchen</option>
            <option value="delivery">delivery</option>
          </select>
          <Button type="button" onClick={() => void addUser()}>
            Add account
          </Button>
        </Card>
      ) : null}

      {tab === "Settings" ? (
        <Card className="grid gap-2">
          <Label htmlFor="hours">Cancel timeline hours</Label>
          <Input id="hours" value={hours} onChange={(e) => setHours(e.target.value)} />
          <Button type="button" onClick={() => void saveTimeline()}>
            Save timeline
          </Button>
        </Card>
      ) : null}

      {message ? <p className="mt-4 text-sm font-semibold">{message}</p> : null}
    </AppShell>
  );
}
