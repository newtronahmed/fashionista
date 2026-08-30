type AvatarProps = {
  name: string;
  src?: string | null;
  size?: 28 | 32 | 40 | 56 | 80;
  className?: string;
};

/** Photo or initials avatar. */
export function Avatar({ name, src, size = 40, className = "" }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span className={`avatar avatar--${size} ${className}`.trim()} aria-hidden={Boolean(src)}>
      {src ? <img src={src} alt="" /> : initials || "·"}
    </span>
  );
}
