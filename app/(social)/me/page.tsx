import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/** Redirects to the signed-in user's public profile. */
export default async function MePage() {
  const user = await requireSession();
  redirect(`/u/${user.id}`);
}
