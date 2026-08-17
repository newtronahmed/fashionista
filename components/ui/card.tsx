import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  as?: "section" | "article" | "div";
  /** Ledger variant uses a stitch top rule instead of a heavy bordered box. */
  variant?: "default" | "ledger";
};

/** Surface card with Stitch Ledger radius and hairline border. */
export function Card({
  children,
  as: Tag = "section",
  className = "",
  variant = "default",
  ...props
}: CardProps) {
  const variantClass = variant === "ledger" ? "card card--ledger" : "card";
  return (
    <Tag className={`${variantClass} stack ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
