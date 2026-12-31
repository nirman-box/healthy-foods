import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

export async function GET() {
  return apiJson("/api/v1/meals");
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return apiJson("/api/v1/meals", { method: "POST", body: JSON.stringify(body) });
}
