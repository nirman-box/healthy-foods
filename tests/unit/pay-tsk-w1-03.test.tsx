import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PayPage from "@/app/pay/page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pay",
}));

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  );
}

describe("TSK-W1-03 pay screen", () => {
  beforeEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("test_tcs_006_pay_accepted", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") return json({ status: "accepted" });
        return json({ id: "plan-100", payment: "unpaid" });
      }),
    );
    render(<PayPage />);
    expect((await screen.findAllByText(/unpaid/)).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Pay" }));
    await waitFor(() => expect(screen.getByText(/Payment accepted/)).toBeTruthy());
    expect(screen.getByText(/Plan payment: accepted/)).toBeTruthy();
  });

  it("test_tcs_007_pay_failed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") {
          return json(
            { detail: { message: "Payment did not go through. The plan is unpaid." } },
            402,
          );
        }
        return json({ id: "plan-100", payment: "unpaid" });
      }),
    );
    render(<PayPage />);
    await screen.findByRole("button", { name: "Pay" });
    expect(screen.queryByRole("button", { name: "Pay with failure" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Pay" }));
    await waitFor(() => expect(screen.getByText(/plan is unpaid/)).toBeTruthy());
  });

  it("test_issue_28_checkout_hides_failure_control", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ id: "plan-100", payment: "unpaid" })),
    );
    render(<PayPage />);
    await screen.findByRole("button", { name: "Pay" });
    expect(screen.queryByText(/Pay with failure/)).toBeNull();
    expect(screen.getByText(/Order summary/)).toBeTruthy();
  });

  it("test_tcs_021_pay_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") return new Promise(() => undefined);
        return json({ id: "plan-100", payment: "unpaid" });
      }),
    );
    render(<PayPage />);
    await screen.findByRole("button", { name: "Pay" });
    fireEvent.click(screen.getByRole("button", { name: "Pay" }));
    expect(screen.getByText(/Still working/)).toBeTruthy();
  });

  it("test_tcs_029_pay_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") {
          return json({ detail: "You cannot do that on this order." }, 403);
        }
        return json({ id: "plan-100", payment: "unpaid" });
      }),
    );
    render(<PayPage />);
    await screen.findByRole("button", { name: "Pay" });
    fireEvent.click(screen.getByRole("button", { name: "Pay" }));
    await waitFor(() => expect(screen.getByText(/cannot do that/)).toBeTruthy());
  });

  it("test_tcs_048_pay_mismatch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/pay") {
          return json(
            { detail: { message: "Payment did not go through. The plan is unpaid." } },
            402,
          );
        }
        return json({ id: "plan-100", payment: "unpaid" });
      }),
    );
    render(<PayPage />);
    await screen.findByRole("button", { name: "Pay" });
    fireEvent.click(screen.getByRole("button", { name: "Pay" }));
    await waitFor(() => expect(screen.getByText(/Payment did not go through/)).toBeTruthy());
    expect(screen.getByText(/Plan payment: unpaid/)).toBeTruthy();
  });
});
