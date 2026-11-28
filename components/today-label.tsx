"use client"

import { persianDate } from "@/lib/format"

export default function TodayLabel() {
  const label = persianDate(new Date(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  return <span suppressHydrationWarning>{label}</span>
}
