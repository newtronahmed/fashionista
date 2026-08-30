import { CreatePostForm } from "@/components/social/create-post-form";
import { requireSession } from "@/lib/auth/guards";
import { getSettings } from "@/lib/db/queries/settings";

export const dynamic = "force-dynamic";

/** Create-post screen without tab bar chrome. */
export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const user = await requireSession();
  const orderId = (await searchParams).orderId;
  const settings = await getSettings(user.id);
  const profileName =
    settings.account?.displayName ||
    settings.account?.businessName ||
    "Fashionista";

  return (
    <main className="shell-composer">
      <CreatePostForm orderId={orderId} profileName={profileName} />
    </main>
  );
}
