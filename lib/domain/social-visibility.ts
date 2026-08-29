/** Pure visibility rules for social profiles and posts. */

/**
 * Returns whether a viewer may see a profile.
 * Owners always can; following another account implies consent to see it;
 * otherwise the profile must be public.
 */
export function canViewProfile(input: {
  profilePublic: boolean;
  isOwner: boolean;
  isFollowing: boolean;
}): boolean {
  if (input.isOwner || input.isFollowing) return true;
  return input.profilePublic;
}

/**
 * Returns whether a post author should be excluded from a viewer's suggested feed.
 * Self and already-followed authors are handled by the caller's query shape; this
 * rule only encodes the privacy decision: private authors are excluded unless the
 * viewer follows them (which implies consent).
 */
export function excludeFromSuggestedFeed(input: {
  authorIsPrivate: boolean;
  isFollowing: boolean;
  isSelf: boolean;
}): boolean {
  if (input.isSelf) return true;
  if (input.isFollowing) return false;
  return input.authorIsPrivate;
}
