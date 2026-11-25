"use client"

import { useEffect, useState } from "react"
import { persianDate } from "@/lib/format"

export default function TodayLabel() {
  const [label, setLabel] = useState("")
  useEffect(() => {
    setLabel(persianDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }))
  }, [])
  return <span suppressHydrationWarning>{label || "\u00a0"}</span>
}
