import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

export async function GET() {
  return apiJson("/api/v1/plans/current");
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return apiJson("/api/v1/plans", { method: "POST", body: JSON.stringify(body) });
}
