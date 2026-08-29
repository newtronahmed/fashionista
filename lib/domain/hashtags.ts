/** Parses hashtag tokens from caption text. */
export function extractHashtags(caption: string): string[] {
  const matches = caption.match(/#[\w]+/g) ?? [];
  return [...new Set(matches.map((tag) => tag.slice(1).toLowerCase()))];
}
