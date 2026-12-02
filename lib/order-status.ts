// Pure module (no Node imports): used by the server and the browser.

export const ORDER_STATUSES = ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "expired", "returned"] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت شده",
  processing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
  expired: "منقضی شده",
  returned: "مرجوع شده",
}

/** Allowed status changes. Anything not listed is rejected. */
export const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["paid", "cancelled", "expired"],
  paid: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  expired: [],
  returned: [],
}

/** Statuses whose reserved stock goes back to the shelf. (Returned goods need inspection first.) */
export const RELEASES_STOCK: readonly OrderStatus[] = ["cancelled", "expired"]

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value)
}

export function labelOf(status: string): string {
  return isOrderStatus(status) ? ORDER_STATUS_LABEL[status] : status
}

/** Progress step for the tracking timeline; null for terminal "off-path" states. */
export function trackStep(status: string): number | null {
  const steps: Record<string, number> = { pending: 0, paid: 1, processing: 2, shipped: 3, delivered: 4 }
  return status in steps ? steps[status] : null
}
