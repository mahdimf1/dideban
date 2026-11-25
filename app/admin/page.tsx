import type { Metadata } from "next"
import AdminDashboard from "@/components/admin-dashboard"

export const metadata: Metadata = {
  title: "دیدبان | پنل مدیریت",
  description: "داشبورد مدیریت فروشگاه تجهیزات نظارتی دیدبان",
}

export default function AdminPage() {
  return <AdminDashboard />
}
