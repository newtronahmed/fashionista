import Link from "next/link";
import { Button } from "./button";

type EmptyStateProps = {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
};

/** Focused guidance with exactly one primary next action. */
export function EmptyState({ title, description, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <hr className="stitch-rule" aria-hidden />
      <h2 className="subtitle">{title}</h2>
      <p className="muted">{description}</p>
      <div>
        <Button asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      </div>
    </section>
  );
}
