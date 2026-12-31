import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PlanPage from "@/app/plan/page";
import LoginPage from "@/app/(auth)/login/page";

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

describe("TSK-W1-01 plan screens", () => {
  beforeEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("test_tcs_001_start_plan", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/plans" && init?.method === "POST") {
          return json({ name: "repeating healthy-meal plan", status: "active" });
        }
        return json({}, 404);
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Start plan" }));
    await waitFor(() => expect(screen.getByText(/is active/)).toBeTruthy());
  });

  it("test_resume_shows_active_after_pause", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/plans/pause") {
          return json({ name: "weekly", status: "paused" });
        }
        if (String(input) === "/api/plans/resume") {
          return json({ name: "weekly", status: "active" });
        }
        return json({ name: "weekly", status: "active" });
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Pause plan" }));
    await waitFor(() => expect(screen.getByText(/is paused/)).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Resume plan" }));
    await waitFor(() => expect(screen.getByText(/is active/)).toBeTruthy());
  });

  it("test_tcs_002_pause_plan", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/plans/pause") return json({ status: "paused", name: "weekly" });
        return json({ status: "active", name: "weekly" });
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Pause plan" }));
    await waitFor(() => expect(screen.getByText(/is paused/)).toBeTruthy());
  });

  it("test_tcs_013_plan_wait", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/plans" && init?.method === "POST") {
          return new Promise(() => undefined);
        }
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return json({}, 404);
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Start plan" }));
    expect(await screen.findByText(/Still working/)).toBeTruthy();
  });

  it("test_tcs_017_plan_change_refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ detail: "refused" }, 403)),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Start plan" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
  });

  it("test_tcs_018_plan_save_failed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo, init?: RequestInit) => {
        if (String(input) === "/api/plans" && init?.method === "POST") {
          return json({ detail: "failed" }, 503);
        }
        return json({}, 404);
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Start plan" }));
    await waitFor(() => expect(screen.getByText(/Try again/)).toBeTruthy());
  });

  it("test_tcs_034_signup_and_signin", () => {
    render(<LoginPage />);
    expect(screen.getByRole("link", { name: "Sign up" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });

  it("test_tcs_043_skip_week", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/plans/skip") {
          return json({ status: "active", name: "weekly", skipped_week: "2026-W01" });
        }
        return json({ status: "active", name: "weekly" });
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Skip week" }));
    await waitFor(() => expect(screen.getAllByText(/Skipped 2026-W01/).length).toBeGreaterThan(0));
  });

  it("test_tcs_044_diet_profile", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/plans/diet") {
          return json({ status: "active", name: "weekly", diet: "vegetarian" });
        }
        return json({ status: "active", name: "weekly" });
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Save diet" }));
    await waitFor(() => expect(screen.getByText(/Diet: vegetarian/)).toBeTruthy());
  });

  it("test_tcs_045_diet_saved_pause_failed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/plans/pause") return json({}, 503);
        if (String(input) === "/api/plans/diet") {
          return json({ status: "active", name: "weekly", diet: "vegetarian" });
        }
        return json({ status: "active", name: "weekly", diet: "vegetarian" });
      }),
    );
    render(<PlanPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Save diet" }));
    await waitFor(() => expect(screen.getByText(/Diet: vegetarian/)).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Pause plan" }));
    await waitFor(() => expect(screen.getByText(/did not finish/)).toBeTruthy());
    expect(screen.getByText(/Diet: vegetarian/)).toBeTruthy();
  });

  it("test_tcs_046_failed_signin", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => json({ error: "no" }, 401)),
    );
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "asha@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(screen.getByText(/Sign-in did not succeed/)).toBeTruthy());
  });

  it("test_issue_32_plan_loading_and_empty_states", async () => {
    let release: (value: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo) => {
        if (String(input) === "/api/auth/me") return json({ role: "subscriber" });
        return new Promise<Response>((resolve) => {
          release = resolve;
        });
      }),
    );
    render(<PlanPage />);
    expect(await screen.findByText(/Loading your plan/)).toBeTruthy();
    expect(screen.queryByText(/No plan yet/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Pause plan" })).toBeNull();
    release(new Response(JSON.stringify({ detail: "no plan" }), { status: 404 }));
    expect(await screen.findByText(/No plan yet/)).toBeTruthy();
    expect(screen.queryByText(/Loading your plan/)).toBeNull();
    expect(screen.getByRole("button", { name: "Pause plan" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Skip week" })).toHaveProperty("disabled", true);
  });
});
