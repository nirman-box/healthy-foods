import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const planId = body.plan_id;
  if (!planId) return Response.json({ detail: "plan_id required" }, { status: 400 });
  return apiJson(`/api/v1/plans/${planId}/pay`, {
    method: "POST",
    body: JSON.stringify({ outcome: body.outcome }),
  });
}
