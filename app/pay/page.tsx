"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Plan = { id?: string; payment?: string; name?: string };

export default function PayPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/plans")
      .then((res) => res.json())
      .then((body) => setPlan(body))
      .catch(() => setMessage("That did not finish. Try again."));
  }, []);

  async function pay(outcome?: string) {
    setMessage("Still working. Stay on this step.");
    const res = await fetch("/api/pay", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan_id: plan?.id, outcome }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = body.detail;
      const text =
        typeof detail === "string"
          ? detail
          : (detail?.message ?? "Payment did not go through. The plan is unpaid.");
      setMessage(text);
      setPlan((current) => (current ? { ...current, payment: "unpaid" } : current));
      return;
    }
    setPlan((current) => (current ? { ...current, payment: body.status } : current));
    setMessage("Payment accepted");
  }

  return (
    <AppShell title="Checkout">
      <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <p className="text-sm font-semibold text-muted-foreground">Plan</p>
          <h2 className="mt-1 text-2xl font-extrabold">{plan?.name ?? "Repeating meal plan"}</h2>
          <p className="mt-4 text-sm">Plan payment: {plan?.payment ?? "unpaid"}</p>
          <div className="mt-3">
            <Badge tone={plan?.payment === "accepted" ? "ok" : "warn"}>
              {plan?.payment ?? "unpaid"}
            </Badge>
          </div>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Weekly plan</p>
          <p className="mt-1 text-3xl font-extrabold">₹1,299</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Paid through the plan checkout. Card details stay with the payment provider.
          </p>
          <div className="mt-4 grid gap-2">
            <Button type="button" onClick={() => void pay()}>
              Pay
            </Button>
            <Button type="button" variant="outline" onClick={() => void pay("failed")}>
              Pay with failure
            </Button>
          </div>
          {message ? <p className="mt-4 text-sm font-semibold">{message}</p> : null}
        </Card>
      </div>
    </AppShell>
  );
}
