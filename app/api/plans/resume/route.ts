import { apiJson } from "@/lib/healthy-foods-api";

export async function POST() {
  return apiJson("/api/v1/plans/current/resume", { method: "POST", body: "{}" });
}
