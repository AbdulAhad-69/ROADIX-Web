import { redirect } from "next/navigation";

// shortcut: redirect /motorist to /sos until Step 8 builds the Motorist Dashboard.
export default function MotoristRedirectPage() {
  redirect("/sos");
}
