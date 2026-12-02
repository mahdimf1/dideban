// Pure module (client + server). The server is the only enforcer; the UI just hides what you cannot use.
import type { OrderStatus } from "@/lib/order-status"

export const ROLES = ["user", "partner", "admin", "accountant", "warehouse", "sales", "support"] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABEL: Record<Role, string> = {
  user: "مشتری",
  partner: "همکار",
  admin: "مدیر کل",
  accountant: "حسابدار",
  warehouse: "انباردار",
  sales: "فروشنده",
  support: "پشتیبان",
}

export type Permission =
  | "stats.read" | "orders.read" | "orders.status" | "orders.ship"
  | "products.read" | "products.write" | "inventory.write"
  | "customers.read" | "customers.roles"
  | "tickets.manage" | "reviews.moderate" | "partners.manage" | "reports.read"

const MATRIX: Record<Role, readonly Permission[] | "*"> = {
  admin: "*",
  accountant: ["stats.read", "orders.read", "orders.status", "customers.read", "reports.read"],
  warehouse: ["stats.read", "orders.read", "orders.ship", "products.read", "inventory.write"],
  sales: ["stats.read", "orders.read", "customers.read", "products.read", "partners.manage"],
  support: ["stats.read", "orders.read", "customers.read", "tickets.manage", "reviews.moderate"],
  partner: [],
  user: [],
}

const ALL: Permission[] = [
  "stats.read", "orders.read", "orders.status", "orders.ship", "products.read", "products.write", "inventory.write",
  "customers.read", "customers.roles", "tickets.manage", "reviews.moderate", "partners.manage", "reports.read",
]

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}
export function permissionsOf(role: Role): Permission[] {
  const m = MATRIX[role]
  return m === "*" ? [...ALL] : [...m]
}
export function can(role: Role, permission: Permission): boolean {
  const m = MATRIX[role]
  return m === "*" || m.includes(permission)
}
export function isStaff(role: Role): boolean {
  return permissionsOf(role).length > 0
}

/** Which order statuses a staff role may set (the allowed transition graph is checked separately). */
export function canSetOrderStatus(role: Role, to: OrderStatus): boolean {
  if (role === "admin") return true
  if (role === "accountant") return to === "paid" || to === "cancelled"
  if (role === "warehouse") return to === "processing" || to === "shipped" || to === "delivered"
  return false
}
