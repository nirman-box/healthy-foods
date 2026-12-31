"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Plan = { id?: string; payment?: string };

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
    <main className="mx-auto max-w-lg p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Pay</h1>
        <p>Plan payment: {plan?.payment ?? "unpaid"}</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={() => void pay()}>
            Pay
          </Button>
          <Button type="button" onClick={() => void pay("failed")}>
            Pay with failure
          </Button>
        </div>
        {message ? <p className="mt-4 text-sm">{message}</p> : null}
      </Card>
    </main>
  );
}
