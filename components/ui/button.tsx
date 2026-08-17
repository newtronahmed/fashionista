import {
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  children: ReactNode;
  variant?: ButtonVariant;
};

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn btn-secondary",
  ghost: "btn btn-ghost",
  danger: "btn btn-danger",
};

/** Renders a touch-friendly action button or styles one child element as a button. */
export function Button({
  asChild = false,
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const merged = `${variantClass[variant]} pressable ${className}`.trim();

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
