import { apiJson } from "@/lib/healthy-foods-api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ subscriberId: string }> },
) {
  const { subscriberId } = await context.params;
  return apiJson(`/api/v1/drop-off/${subscriberId}`);
}
