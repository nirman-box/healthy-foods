"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClipboardList, PackageCheck, ShoppingBag, Utensils } from "lucide-react";
import { PHOTO_CHOICES, formatSlot, menuFor } from "@/lib/menu";
import { fetchWithin, MSG_11, MSG_12, SAVE_WAIT_MS } from "@/lib/wait";

type Order = { meal_id: string; status: string; name: string };
type Meal = {
  catalog_id: string;
  name: string;
  slot?: string;
  kcal?: number | null;
  price?: number | null;
  tag?: string | null;
  image?: string | null;
};
type Payment = { plan_id: string; payment: string; email: string | null };
type Counts = {
  booked: number;
  cancelled: number | null;
  delivered: number;
  missing: string[];
  records: number;
};

const TABS = ["Meals", "Orders", "Payments", "Team", "Settings"] as const;
const SLOTS = ["2027-01-02T12:00:00Z", "2027-01-03T12:00:00Z", "2027-01-04T19:00:00Z"];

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
  const [kcal, setKcal] = useState("540");
  const [price, setPrice] = useState("189");
  const [tag, setTag] = useState("Veg");
  const [image, setImage] = useState("/food/millet-bowl.jpg");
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
    const payRes = await fetch("/api/admin/payments");
    const payBody = await payRes.json().catch(() => ({}));
    setPayments(payBody.payments ?? []);
    setMessage(orderBody.message ?? null);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createMeal() {
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/admin/meals",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: mealName,
          slot,
          kcal: Number(kcal),
          price: Number(price),
          tag,
          image,
        }),
      },
      SAVE_WAIT_MS,
    );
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
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/admin/cancel-timeline",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ hours: Number(hours) }),
      },
      SAVE_WAIT_MS,
    );
    if (!res.ok) {
      setMessage(MSG_12);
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
          [ShoppingBag, "Booked", counts?.booked ?? "—"],
          [PackageCheck, "Delivered", counts?.delivered ?? "—"],
          [ClipboardList, "Orders", orders.length],
          [Utensils, "Records", counts?.records ?? "—"],
        ].map(([Icon, label, value]) => {
          const StatIcon = Icon as typeof ShoppingBag;
          return (
            <Card key={String(label)} className="p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2 text-brand">
                <StatIcon size={16} />
                <p className="text-sm text-muted-foreground">{label}</p>
              </div>
              <p className="mt-2 text-2xl font-extrabold">{value}</p>
            </Card>
          );
        })}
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
            onClick={() => {
              setTab(item);
              setMessage(null);
            }}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Orders" ? (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-bold">Orders</h2>
          </div>
          {orders.length === 0 && !message ? (
            <p className="px-5 py-4">There are no orders yet.</p>
          ) : null}
          <ul>
            {orders.map((order) => (
              <li
                key={order.meal_id}
                className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 last:border-0"
              >
                <span className="font-semibold capitalize">
                  {order.name} · {order.status}
                </span>
                <Badge tone={order.status === "delivered" ? "ok" : "warn"}>{order.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {tab === "Meals" ? (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            <h2 className="text-lg font-bold">Meals</h2>
            {meals.length === 0 ? <p>There are no meals yet.</p> : null}
            {meals.map((meal) => {
              const meta = menuFor(meal.name, meal);
              return (
                <Card key={meal.catalog_id} className="flex gap-4 p-3 shadow-[var(--shadow-card)]">
                  <img src={meta.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-extrabold capitalize">{meal.name}</p>
                      <Badge tone="ok">{meta.tag}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {meta.kcal} kcal · {meta.price}
                      {meal.slot ? ` · ${formatSlot(meal.slot)}` : ""}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-2"
                      onClick={() => void removeMeal(meal.catalog_id)}
                    >
                      Remove meal
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
          <Card className="space-y-3 shadow-[var(--shadow-card)]">
            <h2 className="text-lg font-bold">Add a meal</h2>
            <p className="text-sm text-muted-foreground">
              Photo, kcal, price, and diet tag are saved on the meal. The menu card reads those
              values. A meal saved with only a name uses the house values for that name.
            </p>
            <Label htmlFor="meal">Meal name</Label>
            <Input id="meal" value={mealName} onChange={(e) => setMealName(e.target.value)} />
            <p className="text-sm font-medium">Slot</p>
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-full px-3 py-2 text-sm font-semibold ${slot === option ? "bg-brand text-white" : "bg-muted"}`}
                  onClick={() => setSlot(option)}
                >
                  {formatSlot(option)}
                </button>
              ))}
            </div>
            <Label htmlFor="kcal">kcal</Label>
            <Input id="kcal" value={kcal} onChange={(e) => setKcal(e.target.value)} />
            <Label htmlFor="price">Price (₹)</Label>
            <Input id="price" value={price} onChange={(e) => setPrice(e.target.value)} />
            <p className="text-sm font-medium">Diet tag</p>
            <div className="flex flex-wrap gap-2">
              {["Veg", "Vegan"].map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-full px-3 py-2 text-sm font-semibold ${tag === option ? "bg-brand text-white" : "bg-muted"}`}
                  onClick={() => setTag(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <p className="text-sm font-medium">Photo</p>
            <div className="grid grid-cols-2 gap-2">
              {PHOTO_CHOICES.map((choice) => (
                <button
                  key={choice.image}
                  type="button"
                  className={`overflow-hidden rounded-xl border ${image === choice.image ? "border-brand" : "border-border"}`}
                  onClick={() => setImage(choice.image)}
                >
                  <img src={choice.image} alt={choice.label} className="h-16 w-full object-cover" />
                  <span className="block px-2 py-1 text-xs font-semibold">{choice.label}</span>
                </button>
              ))}
            </div>
            <Button type="button" onClick={() => void createMeal()}>
              Create meal
            </Button>
          </Card>
        </div>
      ) : null}

      {tab === "Payments" ? (
        <Card>
          <h2 className="text-lg font-bold">Payments</h2>
          <ul className="mt-3 space-y-2">
            {payments.map((payment) => (
              <li key={payment.plan_id} className="flex items-center justify-between gap-3">
                <span>
                  {payment.email} · {payment.payment}
                </span>
                <Badge tone={payment.payment === "accepted" ? "ok" : "warn"}>
                  {payment.payment}
                </Badge>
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
        <Card className="grid gap-3 shadow-[var(--shadow-card)]">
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
          <p className="text-sm font-medium">Role</p>
          <div className="flex gap-2">
            {["kitchen", "delivery"].map((option) => (
              <button
                key={option}
                type="button"
                className={`rounded-full px-3 py-2 text-sm font-semibold ${userRole === option ? "bg-brand text-white" : "bg-muted"}`}
                onClick={() => setUserRole(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <select
            id="user-role"
            className="sr-only"
            aria-label="Role"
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
        <Card className="grid gap-3 shadow-[var(--shadow-card)]">
          <h2 className="text-lg font-bold">Cancel timeline</h2>
          <Label htmlFor="hours">Cancel timeline hours</Label>
          <Input id="hours" value={hours} onChange={(e) => setHours(e.target.value)} />
          <Button type="button" onClick={() => void saveTimeline()}>
            Save timeline
          </Button>
        </Card>
      ) : null}

      {message ? (
        <p className="mt-4 rounded-xl bg-brand-muted px-4 py-3 text-sm font-semibold text-brand">
          {message}
        </p>
      ) : null}
    </AppShell>
  );
}
