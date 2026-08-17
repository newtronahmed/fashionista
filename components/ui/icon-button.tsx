import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  children: ReactNode;
};

/** 44×44 icon-only control with a required accessible name. */
export function IconButton({ label, children, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`icon-btn pressable ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
