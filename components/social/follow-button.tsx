"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Follow/unfollow control for public profiles. */
export function FollowButton({
  userId,
  initiallyFollowing,
}: {
  userId: string;
  initiallyFollowing: boolean;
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

  return (
    <Button onClick={toggle} disabled={pending} variant={following ? "secondary" : "primary"}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}
