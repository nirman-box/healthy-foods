import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

const ACTIONS = new Set(["cancel", "ready", "deliver", "kitchen-cancel"]);

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ mealId: string; action: string }> },
) {
  const { mealId, action } = await context.params;
  if (!ACTIONS.has(action)) {
    return Response.json({ detail: "unknown action" }, { status: 404 });
  }
  return apiJson(`/api/v1/meals/${mealId}/${action}`, { method: "POST", body: "{}" });
}
