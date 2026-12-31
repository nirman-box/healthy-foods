import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MealsPage from "@/app/meals/page";
import KitchenPage from "@/app/kitchen/page";
import DeliveryPage from "@/app/delivery/page";
import { clearScreenCache } from "@/lib/screen-cache";

vi.mock("next/navigation", () => ({
  usePathname: () => "/meals",
}));

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

const booked = {
  meal_id: "meal-7",
  name: "millet bowl",
  slot: "2026-12-31T12:00:00Z",
  status: "booked",
  subscriber_id: "sub-1",
};

const catalog = { catalog_id: "cat-1", name: "millet bowl", slot: booked.slot };

describe("TSK-W1-02 meal screens", () => {
  beforeEach(() => {
    cleanup();
    clearScreenCache();
    vi.unstubAllGlobals();
  });

  afterEach(async () => {
    cleanup();
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

  function showMeals(meals: unknown[], message: string | null = null) {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/catalog") return json({ meals: [catalog] });
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return json({ meals, message });
      }),
    );
    render(<MealsPage />);
  }

  it("test_tcs_003_book_meal", async () => {
    const fetchMock = vi.fn((input: RequestInfo, init?: RequestInit) => {
      if (String(input) === "/api/catalog") return json({ meals: [catalog] });
      if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
      if (String(input) === "/api/meals" && init?.method === "POST") {
        return json({ meal_id: "meal-7", status: "booked", name: "millet bowl" });
      }
      return json({
        meals: fetchMock.mock.calls.some((call) => call[1]?.method === "POST") ? [booked] : [],
        message: null,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<MealsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getAllByText(/millet bowl/).length).toBeGreaterThan(0));
  });

  it("test_tcs_004_cancel_meal", async () => {
    showMeals([booked]);
    await screen.findByText(/booked/);
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("/cancel")) return json({ status: "cancelled" });
        if (String(input) === "/api/catalog") return json({ meals: [catalog] });
        return json({ meals: [{ ...booked, status: "cancelled" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByText(/cancelled/)).toBeTruthy());
  });

  it("test_tcs_005_cancel_closed", async () => {
    showMeals([booked]);
    await screen.findByText(/booked/);
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "This meal can no longer be cancelled." }, 409)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByText(/no longer be cancelled/)).toBeTruthy());
  });

  it("test_tcs_008_mark_ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals: [booked], message: null })),
    );
    render(<KitchenPage />);
    await screen.findByRole("button", { name: "Mark ready" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("/ready")) return json({ status: "ready" });
        return json({ meals: [{ ...booked, status: "ready" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark ready" }));
    await waitFor(() => expect(screen.getByText(/ready/)).toBeTruthy());
  });

  it("test_tcs_009_mark_delivered", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).startsWith("/api/drop-off/"))
          return json({ address: "12 Lake Road", pin: "12.97,77.59" });
        return json({ meals: [{ ...booked, status: "ready" }], message: null });
      }),
    );
    render(<DeliveryPage />);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("/deliver")) return json({ status: "delivered" });
        if (String(input).startsWith("/api/drop-off/"))
          return json({ address: "12 Lake Road", pin: "12.97,77.59" });
        return json({ meals: [{ ...booked, status: "delivered" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/delivered/)).toBeTruthy());
  });

  it("test_tcs_010_missed_meal", async () => {
    showMeals([{ ...booked, status: "ready", missed: true }]);
    expect(await screen.findByText(/missed/)).toBeTruthy();
  });

  it("test_tcs_014_no_booked_meal", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        json({
          meals: [],
          message: "There is no booked meal to mark. Check again when a subscriber books.",
        }),
      ),
    );
    render(<KitchenPage />);
    expect(await screen.findByText(/no booked meal/)).toBeTruthy();
  });

  it("test_tcs_015_no_ready_meal", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        json({
          meals: [],
          message:
            "There is no ready meal to deliver. Check again when kitchen marks a meal ready.",
        }),
      ),
    );
    render(<DeliveryPage />);
    expect(await screen.findByText(/no ready meal/)).toBeTruthy();
  });

  it("test_tcs_019_failed_book", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/catalog") return json({ meals: [catalog] });
        if (init?.method === "POST")
          return json({ detail: "That did not finish. Try again." }, 503);
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_020_book_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<MealsPage />);
    expect(await screen.findByText(/Loading the menu/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
  });

  it("test_tcs_022_failed_ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals: [booked], message: null })),
    );
    render(<KitchenPage />);
    await screen.findByRole("button", { name: "Mark ready" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "That did not finish. Try again." }, 503)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark ready" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_023_ready_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<KitchenPage />);
    expect(await screen.findByText(/Loading the kitchen queue/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
  });

  it("test_tcs_024_failed_deliver", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).startsWith("/api/drop-off/"))
          return json({ address: "12 Lake Road", pin: "1" });
        return json({ meals: [{ ...booked, status: "ready" }], message: null });
      }),
    );
    render(<DeliveryPage />);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "That did not finish. Try again." }, 503)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_025_deliver_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<DeliveryPage />);
    expect(await screen.findByText(/Loading ready drops/)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
  });

  it("test_tcs_028_book_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/catalog") return json({ meals: [catalog] });
        if (init?.method === "POST")
          return json({ detail: "You cannot do that on this order." }, 403);
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_030_ready_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals: [booked], message: null })),
    );
    render(<KitchenPage />);
    await screen.findByRole("button", { name: "Mark ready" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "You cannot do that on this order." }, 403)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark ready" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_031_deliver_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).startsWith("/api/drop-off/"))
          return json({ address: "12 Lake Road", pin: "1" });
        return json({ meals: [{ ...booked, status: "ready" }], message: null });
      }),
    );
    render(<DeliveryPage />);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "You cannot do that on this order." }, 403)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_033_kitchen_cancel", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals: [booked], message: null })),
    );
    render(<KitchenPage />);
    await screen.findByRole("button", { name: "Kitchen cancel" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("kitchen-cancel")) return json({ status: "cancelled" });
        return json({ meals: [{ ...booked, status: "cancelled" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kitchen cancel" }));
    await waitFor(() => expect(screen.getByText(/cancelled/)).toBeTruthy());
  });

  it("test_tcs_035_kitchen_screen", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals: [booked], message: null })),
    );
    render(<KitchenPage />);
    expect(await screen.findByRole("button", { name: "Mark ready" })).toBeTruthy();
  });

  it("test_tcs_037_drop_off", async () => {
    showMeals([]);
    await screen.findByRole("button", { name: "Save drop-off" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/drop-off")
          return json({ address: "12 Lake Road", pin: "12.97,77.59" });
        if (String(input) === "/api/catalog") return json({ meals: [] });
        return json({ meals: [], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save drop-off" }));
    await waitFor(() => expect(screen.getByText(/Drop-off saved/)).toBeTruthy());
  });

  it("test_tcs_038_meal_and_slot", async () => {
    showMeals([booked]);
    expect((await screen.findAllByText(/millet bowl/)).length).toBeGreaterThan(0);
    expect(screen.getByText(/booked/)).toBeTruthy();
  });

  it("test_tcs_039_lifecycle", async () => {
    showMeals([{ ...booked, status: "ready" }]);
    expect(await screen.findByText(/ready/)).toBeTruthy();
  });

  it("test_tcs_047_count_pending", async () => {
    showMeals([{ ...booked, status: "cancelled", counts_pending: true }]);
    expect(await screen.findByText(/count pending/)).toBeTruthy();
  });

  it("test_tcs_049_delivery_held", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        json({
          meals: [],
          message:
            "There is no ready meal to deliver. Check again when kitchen marks a meal ready.",
        }),
      ),
    );
    render(<DeliveryPage />);
    expect(await screen.findByText(/no ready meal/)).toBeTruthy();
  });

  it("test_tcs_050_handover_unrecorded", async () => {
    showMeals([{ ...booked, status: "ready", missed: true }]);
    expect(await screen.findByText(/missed/)).toBeTruthy();
  });

  it("test_issue_29_book_confirms_and_updates_list", async () => {
    const fetchMock = vi.fn((input: RequestInfo, init?: RequestInit) => {
      if (String(input) === "/api/catalog") return json({ meals: [catalog] });
      if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
      if (String(input) === "/api/meals" && init?.method === "POST") {
        return json({ meal_id: "meal-7", status: "booked", name: "millet bowl" });
      }
      return json({
        meals: fetchMock.mock.calls.some((call) => call[1]?.method === "POST") ? [booked] : [],
        message: null,
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<MealsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Book meal" }));
    expect(await screen.findByText(/millet bowl is booked/)).toBeTruthy();
    expect(screen.getAllByText(/booked/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/No meals booked yet/)).toBeNull();
  });

  it("test_issue_30_delivery_skeleton_before_dropoff", async () => {
    let releaseDrop: (value: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).startsWith("/api/drop-off/")) {
          return new Promise<Response>((resolve) => {
            releaseDrop = resolve;
          });
        }
        if (String(input) === "/api/auth/me") return json({ role: "delivery" });
        return json({ meals: [{ ...booked, status: "ready" }], message: null });
      }),
    );
    render(<DeliveryPage />);
    expect(await screen.findByText(/millet bowl/i)).toBeTruthy();
    expect(screen.queryByText(/Still working/)).toBeNull();
    expect(screen.queryByText(/Drop-off not saved/)).toBeNull();
    releaseDrop(
      new Response(JSON.stringify({ address: "12 Lake Road", pin: "560001" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    expect(await screen.findByText(/12 Lake Road/)).toBeTruthy();
    expect(screen.queryByText(/Drop-off not saved/)).toBeNull();
  });

  it("test_issue_31_menu_hides_duplicate_quinoa", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/catalog") {
          return json({
            meals: [
              { catalog_id: "q1", name: "quinoa salad", slot: booked.slot },
              { catalog_id: "q2", name: "quinoa salad", slot: booked.slot },
            ],
          });
        }
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    expect(await screen.findAllByRole("button", { name: "Book meal" })).toHaveLength(1);
  });

  it("test_issue_32_dropoff_form_is_styled", async () => {
    showMeals([]);
    expect(await screen.findByRole("heading", { name: "Drop-off" })).toBeTruthy();
    expect(screen.getByLabelText("Drop-off address")).toBeTruthy();
  });
});
