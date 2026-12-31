"use client";

import { useEffect, useState } from "react";
import { CreditCard, Receipt } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingState } from "@/components/loading-state";
import { fetchWithin, MSG_06, MSG_11, MSG_12, PAY_WAIT_MS } from "@/lib/wait";

type Plan = { id?: string; payment?: string; name?: string };

export default function PayPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/plans")
      .then((res) => res.json())
      .then((body) => setPlan(body))
      .catch(() => setMessage(MSG_12))
      .finally(() => setLoading(false));
  }, []);

  async function pay() {
    setPaying(true);
    setMessage(MSG_11);
    const res = await fetchWithin(
      "/api/pay",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan_id: plan?.id }),
      },
      PAY_WAIT_MS,
      MSG_06,
    );
    const body = await res.json().catch(() => ({}));
    setPaying(false);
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
      {loading ? <LoadingState label="Loading checkout." /> : null}
      {!loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-brand">
              <Receipt size={18} />
              <p className="text-sm font-semibold">Order summary</p>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold">{plan?.name ?? "Repeating meal plan"}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex justify-between gap-3">
                <span>Weekly plan</span>
                <span className="font-semibold">₹1,299</span>
              </li>
              <li className="flex justify-between gap-3 text-muted-foreground">
                <span>Delivery</span>
                <span>Included</span>
              </li>
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="font-bold">Total</span>
              <span className="text-2xl font-extrabold">₹1,299</span>
            </div>
            <div className="mt-4">
              <Badge tone={plan?.payment === "accepted" ? "ok" : "warn"}>
                {plan?.payment ?? "unpaid"}
              </Badge>
            </div>
            <p className="mt-3 text-sm">Plan payment: {plan?.payment ?? "unpaid"}</p>
          </Card>
          <Card className="shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-brand">
              <CreditCard size={18} />
              <p className="text-sm font-semibold">Pay for this plan</p>
            </div>
            <p className="mt-3 text-3xl font-extrabold">₹1,299</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Paid through the plan checkout. Card details stay with the payment provider.
            </p>
            <div className="mt-4">
              <Button type="button" className="w-full" onClick={() => void pay()} disabled={paying}>
                Pay
              </Button>
            </div>
            {paying ? (
              <div className="mt-4">
                <LoadingState label={MSG_11} />
              </div>
            ) : null}
            {message && !paying ? <p className="mt-4 text-sm font-semibold">{message}</p> : null}
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
