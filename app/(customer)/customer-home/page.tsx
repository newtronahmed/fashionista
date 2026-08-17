import { redirect } from "next/navigation";

/** Legacy customer home path; canonical destination is /home. */
export default function LegacyCustomerHomeRedirect() {
  redirect("/home");
}
