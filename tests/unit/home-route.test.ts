import { describe, expect, it } from "vitest";
import { homeForRole } from "@/lib/home";

describe("role home after sign-in", () => {
  it("sends each role to its own screen", () => {
    expect(homeForRole("kitchen")).toBe("/kitchen");
    expect(homeForRole("delivery")).toBe("/delivery");
    expect(homeForRole("admin")).toBe("/admin");
    expect(homeForRole("subscriber")).toBe("/plan");
  });
});
