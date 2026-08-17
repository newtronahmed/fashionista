import { CreatePostForm } from "@/components/social/create-post-form";
import { AppHeader } from "@/components/ui/app-header";
import { requireSession } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/** Create-post screen, optionally linked from a completed order. */
export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  await requireSession();
  const orderId = (await searchParams).orderId;
  return (
    <main className="shell stack">
      <AppHeader title="New post" backHref="/feed" />
      <CreatePostForm orderId={orderId} />
    </main>
  );
}
