"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Follow/unfollow control for public profiles. */
export function FollowButton({
  userId,
  initiallyFollowing,
  compact = false,
}: {
  userId: string;
  initiallyFollowing: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initiallyFollowing);
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    await fetch(`/api/v1/users/${userId}/follow`, {
      method: following ? "DELETE" : "POST",
    });
    setFollowing(!following);
    setPending(false);
    router.refresh();
  }

  if (compact) {
    return (
      <button
        type="button"
        className="composer-share"
        onClick={toggle}
        disabled={pending}
        style={{ minHeight: "auto", padding: "0.25rem 0.5rem" }}
      >
        {following ? "Following" : "Follow"}
      </button>
    );
  }

  return (
    <Button onClick={toggle} disabled={pending} variant={following ? "secondary" : "primary"}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}
