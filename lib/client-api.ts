export type AuthUser = { id: number; email: string; role: "user" | "admin" }

const TOKEN_KEY = "didban-token"
const USER_KEY = "didban-user"

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function storeSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event("didban-auth"))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event("didban-auth"))
}

async function parse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`)
  return data as T
}

export async function apiRegister(email: string, password: string) {
  const data = await parse<{ token: string; user: AuthUser }>(
    await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
  )
  storeSession(data.token, data.user)
  return data
}

export async function apiLogin(email: string, password: string) {
  const data = await parse<{ token: string; user: AuthUser }>(
    await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
  )
  storeSession(data.token, data.user)
  return data
}

export async function apiCreateOrder(items: { product_id: number; quantity: number }[]) {
  const token = getStoredToken()
  if (!token) throw new Error("برای ثبت سفارش وارد شوید.")
  return parse<{ order: { id: number; total_price: number; status: string } }>(
    await fetch("/api/orders", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ items }),
    }),
  )
}
