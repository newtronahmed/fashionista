import { NextResponse } from "next/server";
import { toApiError } from "./errors";

/** Returns a JSON success response. */
export function jsonOk<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

/** Returns a contract-shaped JSON response without exposing internal errors. */
export function jsonError(error: unknown): NextResponse {
  const safe = toApiError(error);
  if (safe.status >= 500) {
    console.error("[api]", safe.code, error);
  }
  return NextResponse.json(
    { error: { code: safe.code, message: safe.message } },
    { status: safe.status },
  );
}
