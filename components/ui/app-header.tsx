import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

type AppHeaderProps = {
  title: string;
  eyebrow?: string;
  backHref?: string;
  trailing?: ReactNode;
};

/** Screen header with optional back control and one trailing action. */
export function AppHeader({ title, eyebrow, backHref, trailing }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__titles">
        {backHref ? (
          <Link href={backHref} className="meta back-link">
            <ChevronLeft size={16} aria-hidden />
            Back
          </Link>
        ) : null}
        {eyebrow ? <p className="meta">{eyebrow}</p> : null}
        <h1 className="title">{title}</h1>
      </div>
      {trailing ? <div>{trailing}</div> : null}
    </header>
  );
}
