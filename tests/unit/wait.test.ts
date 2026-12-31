import { describe, expect, it, vi } from "vitest";
import { fetchWithin, MSG_06, MSG_12 } from "@/lib/wait";

describe("fetchWithin", () => {
  it("returns the timeout response when the request stays open past the limit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    const started = Date.now();
    const res = await fetchWithin("/api/plans", { method: "POST" }, 200);
    const body = await res.json();
    expect(res.status).toBe(504);
    expect(body.detail).toBe(MSG_12);
    expect(Date.now() - started).toBeGreaterThanOrEqual(200);
    vi.unstubAllGlobals();
  });

  it("Fixes #38 pay timeout uses MSG-06", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    const res = await fetchWithin("/api/pay", { method: "POST" }, 50, MSG_06);
    const body = await res.json();
    expect(res.status).toBe(504);
    expect(body.detail).toBe(MSG_06);
    vi.unstubAllGlobals();
  });
});
