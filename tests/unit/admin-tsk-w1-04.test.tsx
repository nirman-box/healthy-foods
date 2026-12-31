import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminPage from "@/app/admin/page";
import { clearScreenCache } from "@/lib/screen-cache";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin",
}));

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

const order = { meal_id: "meal-7", name: "millet bowl", status: "booked" };
const meal = { catalog_id: "cat-1", name: "millet bowl" };

function stub(overrides: Record<string, unknown> = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo, init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith("/api/admin/orders")) {
        if (overrides.ordersStatus)
          return json(overrides.ordersBody ?? {}, Number(overrides.ordersStatus));
        return json(overrides.orders ?? { orders: [order], message: null });
      }
      if (url.includes("/remove")) return json({ message: "This meal is removed." });
      if (url.startsWith("/api/admin/meals") && init?.method === "POST") {
        if (overrides.createStatus)
          return json(
            { detail: "That did not finish. Try again." },
            Number(overrides.createStatus),
          );
        return json(meal);
      }
      if (url.includes("/remove")) return json({ message: "This meal is removed." });
      if (url.startsWith("/api/admin/meals"))
        return json(overrides.meals ?? { meals: [meal], message: null });
      if (url.startsWith("/api/admin/counts")) {
        return json(
          overrides.counts ?? { booked: 1, cancelled: 0, delivered: 0, missing: [], records: 1 },
        );
      }
      if (url.startsWith("/api/admin/payments")) {
        return json({
          payments: [{ plan_id: "plan-1", payment: "accepted", email: "asha@example.com" }],
        });
      }
      if (url.startsWith("/api/admin/metrics")) return json({ count: 1, records_kept: 1 });
      if (url.startsWith("/api/admin/cancel-timeline")) return json({ cancel_hours: 2 });
      return json({});
    }),
  );
}

describe("TSK-W1-04 admin screens", () => {
  beforeEach(() => {
    cleanup();
    clearScreenCache();
    vi.unstubAllGlobals();
  });

  it("test_tcs_011_admin_orders", async () => {
    stub();
    render(<AdminPage />);
    expect(await screen.findByText(/millet bowl · booked/)).toBeTruthy();
  });

  it("test_tcs_012_counts_keep_records", async () => {
    stub({ counts: { booked: 0, cancelled: 1, delivered: 0, missing: [], records: 1 } });
    render(<AdminPage />);
    expect(await screen.findByText(/cancelled 1/)).toBeTruthy();
    expect(screen.getByText(/Records 1/)).toBeTruthy();
  });

  it("test_tcs_016_no_orders", async () => {
    stub({ orders: { orders: [], message: "There are no orders yet." } });
    render(<AdminPage />);
    expect(await screen.findByText(/no orders yet/)).toBeTruthy();
  });

  it("test_tcs_026_failed_admin_read", async () => {
    stub({ ordersStatus: 503, ordersBody: { detail: "That did not finish. Try again." } });
    render(<AdminPage />);
    expect(await screen.findByText(/did not finish/)).toBeTruthy();
  });

  it("test_tcs_027_admin_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<AdminPage />);
    expect(await screen.findByText(/Loading the dashboard/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
  });

  it("test_tcs_032_orders_refused", async () => {
    stub({ ordersStatus: 403, ordersBody: { detail: "You cannot do that on this order." } });
    render(<AdminPage />);
    expect(await screen.findByText(/cannot do that/)).toBeTruthy();
  });

  it("test_tcs_036_admin_screen", async () => {
    stub();
    render(<AdminPage />);
    expect(await screen.findByRole("heading", { name: "Admin" })).toBeTruthy();
  });

  it("test_tcs_040_cancel_timeline", async () => {
    stub();
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Settings" }));
    await screen.findByRole("button", { name: "Save timeline" });
    fireEvent.click(screen.getByRole("button", { name: "Save timeline" }));
    await waitFor(() => expect(screen.getByText(/Cancel timeline is 24 hours/)).toBeTruthy());
  });

  it("test_tcs_041_payments_tagged", async () => {
    stub();
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Payments" }));
    expect(await screen.findByText(/asha@example.com · accepted/)).toBeTruthy();
  });

  it("test_tcs_042_sliced_metrics", async () => {
    stub();
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Payments" }));
    await screen.findByRole("button", { name: "Slice booked" });
    fireEvent.click(screen.getByRole("button", { name: "Slice booked" }));
    await waitFor(() => expect(screen.getByText(/Records kept: 1/)).toBeTruthy());
  });

  it("test_tcs_051_missing_counts", async () => {
    stub({
      counts: { booked: 0, cancelled: null, delivered: 0, missing: ["cancelled"], records: 1 },
    });
    render(<AdminPage />);
    expect(await screen.findByText(/Missing: cancelled/)).toBeTruthy();
  });

  it("test_tcs_052_create_meal", async () => {
    let created = false;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        const url = String(input);
        if (url.startsWith("/api/admin/orders")) return json({ orders: [order], message: null });
        if (url.startsWith("/api/admin/meals") && init?.method === "POST") {
          created = true;
          return json(meal);
        }
        if (url.startsWith("/api/admin/meals"))
          return json({ meals: created ? [meal] : [], message: null });
        if (url.startsWith("/api/admin/counts")) {
          return json({ booked: 1, cancelled: 0, delivered: 0, missing: [], records: 1 });
        }
        if (url.startsWith("/api/admin/payments")) return json({ payments: [] });
        return json({});
      }),
    );
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    await screen.findByRole("button", { name: "Create meal" });
    fireEvent.click(screen.getByRole("button", { name: "Create meal" }));
    await waitFor(() => expect(screen.getByText(/millet bowl/)).toBeTruthy());
  });

  it("test_tcs_053_remove_meal", async () => {
    stub();
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    await screen.findByRole("button", { name: "Remove meal" });
    fireEvent.click(screen.getByRole("button", { name: "Remove meal" }));
    await waitFor(() => expect(screen.getByText(/meal is removed/)).toBeTruthy());
  });

  it("test_tcs_054_transfer_message", async () => {
    stub();
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    await screen.findByRole("button", { name: "Remove meal" });
    fireEvent.click(screen.getByRole("button", { name: "Remove meal" }));
    await waitFor(() => expect(screen.getByText(/removed/)).toBeTruthy());
  });

  it("test_tcs_055_create_refused", async () => {
    stub({ createStatus: 403 });
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    await screen.findByRole("button", { name: "Create meal" });
    fireEvent.click(screen.getByRole("button", { name: "Create meal" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_056_no_meals", async () => {
    stub({ meals: { meals: [], message: "There are no meals yet." } });
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    expect((await screen.findAllByText(/no meals yet/)).length).toBeGreaterThan(0);
  });

  it("test_tcs_057_failed_create", async () => {
    stub({ createStatus: 503 });
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    await screen.findByRole("button", { name: "Create meal" });
    fireEvent.click(screen.getByRole("button", { name: "Create meal" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_058_create_wait", async () => {
    stub();
    const original = globalThis.fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input).startsWith("/api/admin/meals") && init?.method === "POST") {
          return new Promise(() => undefined);
        }
        return original(input, init);
      }),
    );
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Meals" }));
    fireEvent.click(await screen.findByRole("button", { name: "Create meal" }));
    expect(await screen.findByText(/Still working/)).toBeTruthy();
  });
});
