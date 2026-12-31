import { NextResponse } from "next/server";
import { getSessionToken } from "@/lib/auth";
import { env } from "@/lib/env";

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getSessionToken();
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);
  return fetch(`${env.UPSTREAM_BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
}

export async function apiJson(path: string, init: RequestInit = {}): Promise<NextResponse> {
  const res = await apiFetch(path, init);
  const body = await res.json().catch(() => ({}));
  return NextResponse.json(body, { status: res.status });
}
