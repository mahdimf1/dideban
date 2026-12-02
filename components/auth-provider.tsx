"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react"
import { apiLogin, apiLogout, apiMe, apiOtpVerify, apiRegister, type AuthUser } from "@/lib/client-api"
import type { Permission } from "@/lib/permissions"

type State = { status: "loading" | "ready"; user: AuthUser | null; permissions: Permission[] }

const SERVER_STATE: State = { status: "loading", user: null, permissions: [] }
let state: State = SERVER_STATE
let started = false
const listeners = new Set<() => void>()

function setState(next: State) {
  state = next
  listeners.forEach((l) => l())
}

async function refresh() {
  try {
    const data = await apiMe()
    setState({ status: "ready", user: data.user, permissions: data.permissions })
  } catch {
    setState({ status: "ready", user: null, permissions: [] })
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  if (!started) {
    started = true
    void refresh() // first subscriber loads the session from the HttpOnly cookie
  }
  return () => {
    listeners.delete(onChange)
  }
}

type AuthContextValue = State & {
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  loginWithOtp: (phone: string, code: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snap = useSyncExternalStore(subscribe, () => state, () => SERVER_STATE)

  const login = useCallback(async (email: string, password: string) => {
    await apiLogin(email, password)
    await refresh()
  }, [])
  const register = useCallback(async (email: string, password: string) => {
    await apiRegister(email, password)
    await refresh()
  }, [])
  const loginWithOtp = useCallback(async (phone: string, code: string) => {
    await apiOtpVerify(phone, code)
    await refresh()
  }, [])
  const logout = useCallback(async () => {
    await apiLogout().catch(() => {})
    setState({ status: "ready", user: null, permissions: [] })
  }, [])

  const value = useMemo(
    () => ({ ...snap, loading: snap.status === "loading", login, register, loginWithOtp, logout, refresh }),
    [snap, login, register, loginWithOtp, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
