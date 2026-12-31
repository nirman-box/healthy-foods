import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return apiJson("/api/v1/plans/current/skip", { method: "POST", body: JSON.stringify(body) });
}
