import {
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";

export type MarketingButtonVariant = "primary" | "ghost" | "outline";

type MarketingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  children: ReactNode;
  variant?: MarketingButtonVariant;
};

const variantClass: Record<MarketingButtonVariant, string> = {
  primary: "mkt-btn mkt-btn--primary",
  ghost: "mkt-btn mkt-btn--ghost",
  outline: "mkt-btn mkt-btn--outline",
};

/** Marketing CTA with hover, active, and focus-visible states. */
export function MarketingButton({
  asChild = false,
  children,
  variant = "primary",
  className = "",
  ...props
}: MarketingButtonProps) {
  const merged = `${variantClass[variant]} ${className}`.trim();

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child, {
      className: `${merged} ${child.props.className ?? ""}`.trim(),
    });
  }

  return (
    <button className={merged} {...props}>
      {children}
    </button>
  );
}
