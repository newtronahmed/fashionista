import "server-only";
import { ApiError } from "@/lib/api/errors";
import { verifySession } from "./session";

export type AuthenticatedUser = NonNullable<
  Awaited<ReturnType<typeof verifySession>>
>["user"];

/** Requires an authenticated user for server data access. */
export async function requireSession(): Promise<AuthenticatedUser> {
  const session = await verifySession();
  if (!session) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
  return session.user;
}

/** Requires authentication and the specified immutable account role. */
export async function requireRole(
  role: "designer" | "customer",
): Promise<AuthenticatedUser> {
  const user = await requireSession();
  if (user.role !== role) {
    throw new ApiError(403, "FORBIDDEN", "You do not have access to this resource.");
  }
  return user;
}
