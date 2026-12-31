import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PlanPage from "@/app/plan/page";
import MealsPage from "@/app/meals/page";
import PayPage from "@/app/pay/page";
import KitchenPage from "@/app/kitchen/page";
import DeliveryPage from "@/app/delivery/page";
import AdminPage from "@/app/admin/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/plan",
}));

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

function hang() {
  return new Promise<Response>(() => undefined);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function expectTimeout(limitMs: number, pattern = /That did not finish/) {
  const started = Date.now();
  const deadline = started + limitMs + 5_000;
  while (Date.now() < deadline) {
    if (screen.queryByText(pattern)) {
      return { started, ended: Date.now(), elapsedMs: Date.now() - started };
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`timeout message missing after ${Date.now() - started}ms`);
}

describe("real-clock wait limits", () => {
  it("REQ-13 plan save shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/plans" && init?.method === "POST") return hang();
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return json({}, 404);
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Start plan" }));
    expect(await screen.findByText(/Still working/)).toBeTruthy();
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
    expect(timed.elapsedMs).toBeLessThan(70_000);
  }, 80_000);

  it("REQ-20 book meal shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/catalog") {
          return json({
            meals: [{ catalog_id: "cat-1", name: "millet bowl", slot: "2027-01-02T12:00:00Z" }],
          });
        }
        if (String(input) === "/api/meals" && init?.method === "POST") return hang();
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Book meal" }));
    expect(await screen.findByText(/Still working/)).toBeTruthy();
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
  }, 80_000);

  it("REQ-23 kitchen ready shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input).includes("/ready") && init?.method === "POST") return hang();
        if (String(input) === "/api/auth/me") return json({ role: "kitchen" });
        return json({
          meals: [
            {
              meal_id: "meal-7",
              name: "millet bowl",
              slot: "2027-01-02T12:00:00Z",
              status: "booked",
              subscriber_id: "sub-1",
            },
          ],
          message: null,
        });
      }),
    );
    render(<KitchenPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Mark ready" }));
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
  }, 80_000);

  it("REQ-25 delivery mark shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input).includes("/deliver") && init?.method === "POST") return hang();
        if (String(input).startsWith("/api/drop-off/")) {
          return json({ address: "12 Lake Road", pin: "560001" });
        }
        if (String(input) === "/api/auth/me") return json({ role: "delivery" });
        return json({
          meals: [
            {
              meal_id: "meal-7",
              name: "millet bowl",
              slot: "2027-01-02T12:00:00Z",
              status: "ready",
              subscriber_id: "sub-1",
            },
          ],
          message: null,
        });
      }),
    );
    render(<DeliveryPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Mark delivered" }));
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
  }, 80_000);

  it("REQ-27 admin save shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        const url = String(input);
        if (url.startsWith("/api/admin/meals") && init?.method === "POST") return hang();
        if (url.startsWith("/api/admin/orders")) return json({ orders: [], message: null });
        if (url.startsWith("/api/admin/meals")) return json({ meals: [], message: null });
        if (url.startsWith("/api/admin/counts")) {
          return json({ booked: 0, cancelled: 0, delivered: 0, missing: [], records: 0 });
        }
        if (url.startsWith("/api/admin/payments")) return json({ payments: [] });
        if (url === "/api/auth/me") return json({ role: "admin" });
        return json({});
      }),
    );
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    fireEvent.click(await screen.findByRole("button", { name: "Create meal" }));
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
  }, 80_000);

  it("REQ-58 admin settings save shows the timeout after 60 seconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/cancel-timeline") && init?.method === "POST") return hang();
        if (url.startsWith("/api/admin/orders")) return json({ orders: [], message: null });
        if (url.startsWith("/api/admin/meals")) return json({ meals: [], message: null });
        if (url.startsWith("/api/admin/counts")) {
          return json({ booked: 0, cancelled: 0, delivered: 0, missing: [], records: 0 });
        }
        if (url.startsWith("/api/admin/payments")) return json({ payments: [] });
        if (url === "/api/auth/me") return json({ role: "admin" });
        return json({});
      }),
    );
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Settings" }));
    fireEvent.click(await screen.findByRole("button", { name: "Save timeline" }));
    const timed = await expectTimeout(60_000);
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(60_000);
  }, 80_000);

  it("REQ-21 pay shows MSG-06 after 5 minutes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") return hang();
        return json({ id: "plan-100", payment: "unpaid", name: "weekly" });
      }),
    );
    render(<PayPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Pay" }));
    expect(await screen.findByText(/Still working/)).toBeTruthy();
    const timed = await expectTimeout(
      5 * 60_000,
      /Payment did not go through. The plan is unpaid. You can try paying again./,
    );
    expect(timed.elapsedMs).toBeGreaterThanOrEqual(5 * 60_000);
    expect(timed.elapsedMs).toBeLessThan(5 * 60_000 + 15_000);
    expect(screen.queryByText(/That did not finish/)).toBeNull();
    expect(screen.getByText(/Plan payment: unpaid/)).toBeTruthy();
  }, 330_000);
});
