import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminPage from "@/app/admin/page";
import DeliveryPage from "@/app/delivery/page";
import KitchenPage from "@/app/kitchen/page";
import { clearScreenCache, writeScreenCache } from "@/lib/screen-cache";

vi.mock("next/navigation", () => ({
  usePathname: () => "/kitchen",
}));

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

const booked = {
  meal_id: "meal-19f7df06",
  name: "millet bowl",
  slot: "2027-01-02T12:00:00Z",
  status: "booked",
  subscriber_id: "sub-1",
};

describe("round 4b screen stability", () => {
  beforeEach(() => {
    cleanup();
    clearScreenCache();
    vi.unstubAllGlobals();
  });

  afterEach(async () => {
    cleanup();
    await Promise.resolve();
    clearScreenCache();
    vi.unstubAllGlobals();
  });

  it("Fixes #40 kitchen queue stays on screen after the meals load", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/auth/me") {
          return json({ role: "kitchen", email: "kitchen4@example.com" });
        }
        return json({ meals: [booked], message: null });
      }),
    );
    render(<KitchenPage />);
    expect(await screen.findByRole("heading", { name: /millet bowl/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mark ready" })).toBeTruthy();
    expect(screen.queryByText(/Sign in/)).toBeNull();
  });

  it("Fixes #41 delivery keeps the loaded drop visible during a refresh", async () => {
    writeScreenCache("delivery-drops", {
      meals: [{ ...booked, status: "ready" }],
      drops: { "sub-1": { address: "12 Lake Road", pin: "560001" } },
    });
    let release: (value: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/auth/me") return json({ role: "delivery" });
        if (String(input) === "/api/meals") {
          return new Promise<Response>((resolve) => {
            release = resolve;
          });
        }
        return json({ address: "12 Lake Road", pin: "560001" });
      }),
    );
    render(<DeliveryPage />);
    expect(screen.getByText(/12 Lake Road/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
    expect(screen.queryByText(/Loading ready drops/)).toBeNull();
    release(
      new Response(JSON.stringify({ meals: [{ ...booked, status: "ready" }], message: null }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    await waitFor(() => expect(screen.getByText(/12 Lake Road/)).toBeTruthy());
  });

  it("Fixes #41 admin keeps loaded orders and does not flash Still working", async () => {
    writeScreenCache("admin-dashboard", {
      orders: [{ meal_id: "meal-7", name: "quinoa salad", status: "ready" }],
      meals: [],
      payments: [],
      counts: { booked: 3, cancelled: 0, delivered: 0, missing: [], records: 3 },
    });
    const pending: Array<(value: Response) => void> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            pending.push(resolve);
          }),
      ),
    );
    render(<AdminPage />);
    expect(screen.getByText(/quinoa salad/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
    expect(screen.queryByText(/Loading the dashboard/)).toBeNull();
    for (const release of pending) {
      release(
        new Response(
          JSON.stringify({
            orders: [{ meal_id: "meal-7", name: "quinoa salad", status: "ready" }],
            meals: [],
            payments: [],
            counts: { booked: 3, cancelled: 0, delivered: 0, missing: [], records: 3 },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );
    }
    await waitFor(() => expect(screen.getByText(/quinoa salad/)).toBeTruthy());
  });
});
