import { NextRequest } from "next/server";
import { apiJson } from "@/lib/healthy-foods-api";

async function forward(request: NextRequest, path: string[]) {
  const search = request.nextUrl.search;
  const body = request.method === "GET" ? undefined : await request.text();
  return apiJson(`/api/v1/admin/${path.join("/")}${search}`, {
    method: request.method,
    body,
  });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return forward(request, path);
}
