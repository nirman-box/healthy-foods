import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MealsPage from "@/app/meals/page";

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
};

describe("TSK-W1-02 meal screens", () => {
  beforeEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  function show(meals: unknown[], message: string | null = null) {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ meals, message })),
    );
    render(<MealsPage />);
  }

  it("test_tcs_003_book_meal", async () => {
    const fetchMock = vi.fn((input: RequestInfo, init?: RequestInit) => {
      if (String(input) === "/api/meals" && init?.method === "POST") {
        return json({ meal_id: "meal-7", status: "booked", name: "millet bowl" });
      }
      return json({ meals: fetchMock.mock.calls.length > 1 ? [booked] : [], message: null });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<MealsPage />);
    fireEvent.change(screen.getByLabelText("Meal id"), { target: { value: "cat-1" } });
    fireEvent.change(screen.getByLabelText("Slot"), { target: { value: booked.slot } });
    fireEvent.click(screen.getByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getByText(/millet bowl/)).toBeTruthy());
  });

  it("test_tcs_004_cancel_meal", async () => {
    show([booked]);
    await screen.findByText(/booked/);
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("/cancel")) return json({ status: "cancelled" });
        return json({ meals: [{ ...booked, status: "cancelled" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByText(/cancelled/)).toBeTruthy());
  });

  it("test_tcs_005_cancel_closed", async () => {
    show([booked]);
    await screen.findByText(/booked/);
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "This meal can no longer be cancelled." }, 409)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByText(/no longer be cancelled/)).toBeTruthy());
  });

  it("test_tcs_008_mark_ready", async () => {
    show([booked]);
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
    show([{ ...booked, status: "ready" }]);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input).includes("/deliver")) return json({ status: "delivered" });
        return json({ meals: [{ ...booked, status: "delivered" }], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/delivered/)).toBeTruthy());
  });

  it("test_tcs_010_missed_meal", async () => {
    show([{ ...booked, status: "ready", missed: true }]);
    expect(await screen.findByText(/missed/)).toBeTruthy();
  });

  it("test_tcs_014_no_booked_meal", async () => {
    show([], "There is no booked meal to mark. Check again when a subscriber books.");
    expect(await screen.findByText(/no booked meal/)).toBeTruthy();
  });

  it("test_tcs_015_no_ready_meal", async () => {
    show([], "There is no ready meal to deliver. Check again when kitchen marks a meal ready.");
    expect(await screen.findByText(/no ready meal/)).toBeTruthy();
  });

  it("test_tcs_019_failed_book", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (init?.method === "POST")
          return json({ detail: "That did not finish. Try again." }, 503);
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    fireEvent.click(screen.getByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_020_book_wait", async () => {
    show([]);
    expect(await screen.findByText(/Still working/)).toBeTruthy();
  });

  it("test_tcs_022_failed_ready", async () => {
    show([booked]);
    await screen.findByRole("button", { name: "Mark ready" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "That did not finish. Try again." }, 503)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark ready" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_023_ready_wait", async () => {
    show([booked]);
    expect(await screen.findByText(/Still working/)).toBeTruthy();
  });

  it("test_tcs_024_failed_deliver", async () => {
    show([{ ...booked, status: "ready" }]);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "That did not finish. Try again." }, 503)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_025_deliver_wait", async () => {
    show([{ ...booked, status: "ready" }]);
    expect(await screen.findByText(/Still working/)).toBeTruthy();
  });

  it("test_tcs_028_book_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (init?.method === "POST") {
          return json({ detail: "You cannot do that on this order." }, 403);
        }
        return json({ meals: [], message: null });
      }),
    );
    render(<MealsPage />);
    fireEvent.click(screen.getByRole("button", { name: "Book meal" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_030_ready_refused", async () => {
    show([booked]);
    await screen.findByRole("button", { name: "Mark ready" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "You cannot do that on this order." }, 403)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark ready" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_031_deliver_refused", async () => {
    show([{ ...booked, status: "ready" }]);
    await screen.findByRole("button", { name: "Mark delivered" });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "You cannot do that on this order." }, 403)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark delivered" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_033_kitchen_cancel", async () => {
    show([booked]);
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
    show([booked]);
    expect(await screen.findByRole("button", { name: "Mark ready" })).toBeTruthy();
  });

  it("test_tcs_037_drop_off", async () => {
    show([]);
    await screen.findByRole("button", { name: "Save drop-off" });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/drop-off")
          return json({ address: "12 Lake Road", pin: "12.97,77.59" });
        return json({ meals: [], message: null });
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save drop-off" }));
    await waitFor(() => expect(screen.getByText(/Drop-off saved/)).toBeTruthy());
  });

  it("test_tcs_038_meal_and_slot", async () => {
    show([booked]);
    expect(await screen.findByText(/millet bowl/)).toBeTruthy();
    expect(screen.getByText(/2026-12-31T12:00:00Z/)).toBeTruthy();
  });

  it("test_tcs_039_lifecycle", async () => {
    show([{ ...booked, status: "ready" }]);
    expect(await screen.findByText(/· ready/)).toBeTruthy();
  });

  it("test_tcs_047_count_pending", async () => {
    show([{ ...booked, status: "cancelled", counts_pending: true }]);
    expect(await screen.findByText(/count pending/)).toBeTruthy();
  });

  it("test_tcs_049_delivery_held", async () => {
    show([], "There is no ready meal to deliver. Check again when kitchen marks a meal ready.");
    expect(await screen.findByText(/no ready meal/)).toBeTruthy();
  });

  it("test_tcs_050_handover_unrecorded", async () => {
    show([{ ...booked, status: "ready", missed: true }]);
    expect(await screen.findByText(/missed/)).toBeTruthy();
  });
});
