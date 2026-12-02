import { redirect } from "next/navigation"

// Replaced by real modules: payments/shipping live on the orders page; warranty requests arrive as support tickets.
export default function Page() {
  redirect("/admin/support")
}
