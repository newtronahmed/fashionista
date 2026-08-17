import Link from "next/link";
import type { ReactNode } from "react";

type ListRowProps = {
  href: string;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  leading?: ReactNode;
};

/** 56px+ tappable row for customer and order lists. */
export function ListRow({ href, title, subtitle, trailing, leading }: ListRowProps) {
  return (
    <Link href={href} className="list-row pressable">
      {leading ? <span className="list-row__leading">{leading}</span> : null}
      <span className="list-row__body">
        <strong>{title}</strong>
        {subtitle ? <span className="meta">{subtitle}</span> : null}
      </span>
      {trailing ? <span className="list-row__trailing">{trailing}</span> : null}
    </Link>
  );
}
