type AvatarProps = {
  name: string;
  src?: string | null;
  size?: 32 | 40 | 56;
};

/** Photo or initials avatar. */
export function Avatar({ name, src, size = 40 }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span className={`avatar avatar--${size}`} aria-hidden={Boolean(src)}>
      {src ? <img src={src} alt="" /> : initials || "·"}
    </span>
  );
}
