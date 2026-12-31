import { apiJson } from "@/lib/healthy-foods-api";

export async function GET() {
  return apiJson("/api/v1/catalog");
}
