import { redirect } from "next/navigation";

/** Legacy inbox path; Activity tab is the canonical surface. */
export default function NotificationInboxRedirect() {
  redirect("/activity");
}
