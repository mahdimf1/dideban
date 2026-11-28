"use client"

import { useCallback, useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  window.addEventListener("storage", onStoreChange)
  return () => {
    observer.disconnect()
    window.removeEventListener("storage", onStoreChange)
  }
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark")
}

function getServerSnapshot() {
  return false
}

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark")
    document.documentElement.classList.toggle("dark", next)
    try {
      // Explicit choice only — site default remains light when key is absent/light
      localStorage.setItem("theme", next ? "dark" : "light")
    } catch {}
  }, [])

  return (
    <button
      className={`theme-toggle ${compact ? "theme-toggle-compact" : ""}`}
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "فعال‌کردن تم روشن" : "فعال‌کردن تم تاریک"}
      title={isDark ? "تم روشن" : "تم تاریک"}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
      {!compact && <span>{isDark ? "روشن" : "تاریک"}</span>}
    </button>
  )
}
