"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react"
import {
  apiLogin,
  apiRegister,
  clearSession,
  getStoredToken,
  getStoredUser,
  type AuthUser,
} from "@/lib/client-api"

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener("didban-auth", onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener("didban-auth", onChange)
  }
}

function getSnapshot() {
  return `${getStoredToken() ?? ""}|${JSON.stringify(getStoredUser())}`
}

function getServerSnapshot() {
  return "|"
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const { user, token } = useMemo(() => {
    const [t, u] = snap.split("|")
    return {
      token: t || null,
      user: u && u !== "null" ? (JSON.parse(u) as AuthUser) : null,
    }
  }, [snap])

  const login = useCallback(async (email: string, password: string) => {
    await apiLogin(email, password)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    await apiRegister(email, password)
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [])

  const value = useMemo(
    () => ({ user, token, login, register, logout }),
    [user, token, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
