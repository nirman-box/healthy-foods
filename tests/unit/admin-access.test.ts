import { describe, expect, it } from "vitest";
import { canOpenAdmin } from "@/lib/admin-access";

describe("admin route guard", () => {
  it("refuses a subscriber and allows an admin", () => {
    expect(canOpenAdmin("subscriber")).toBe(false);
    expect(canOpenAdmin("kitchen")).toBe(false);
    expect(canOpenAdmin("delivery")).toBe(false);
    expect(canOpenAdmin("admin")).toBe(true);
  });
});
