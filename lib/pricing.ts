// Shared by the browser (cart/checkout preview) and the server (/api/orders).
// The server is authoritative: it recomputes everything from this module and its own DB prices.

export const PROVINCES = [
  "تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "گیلان", "خوزستان", "کرمان", "سایر استان‌ها",
] as const

export const COUPONS: Record<string, number> = { DIDBAN10: 0.1, NASB5: 0.05 }
export const FREE_SHIPPING_FROM = 10_000_000
export const BUNDLE_DISCOUNT = 0.05
/** Extra discount for approved partners (role "partner"). Applied by the server from the user's role. */
export const PARTNER_DISCOUNT = 0.08
/** A designer bundle must contain at least one product of each of these roles. */
export const BUNDLE_ROLES = ["camera_ip", "nvr", "drive", "switch_poe"] as const

export const SHIPPING_METHODS = [
  { id: "post", label: "پست پیشتاز", note: "۳ تا ۵ روز کاری", price: 85_000, tehranOnly: false },
  { id: "tipax", label: "تیپاکس", note: "۲ تا ۴ روز کاری", price: 120_000, tehranOnly: false },
  { id: "courier", label: "پیک (فقط تهران)", note: "همان روز", price: 60_000, tehranOnly: true },
] as const

export const PAYMENT_METHODS = [
  { id: "online", label: "پرداخت آنلاین", tehranOnly: false },
  { id: "installment", label: "پرداخت اقساطی", tehranOnly: false },
  { id: "cod", label: "پرداخت در محل (تهران)", tehranOnly: true },
] as const

export function isValidCoupon(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(COUPONS, code)
}

export function bundleDiscountOf(bundleSubtotal: number): number {
  return Math.round(bundleSubtotal * BUNDLE_DISCOUNT)
}

export function computeTotals(input: { subtotal: number; bundleSubtotal: number; coupon: string; shippingId?: string; partner?: boolean }) {
  const bundleDiscount = bundleDiscountOf(input.bundleSubtotal)
  const afterBundle = input.subtotal - bundleDiscount
  const partnerDiscount = input.partner ? Math.round(afterBundle * PARTNER_DISCOUNT) : 0
  const goods = afterBundle - partnerDiscount
  const couponDiscount = isValidCoupon(input.coupon) ? Math.round(goods * COUPONS[input.coupon]) : 0
  const method = SHIPPING_METHODS.find((m) => m.id === input.shippingId)
  const shipping = !method || goods >= FREE_SHIPPING_FROM ? 0 : method.price
  return { subtotal: input.subtotal, bundleDiscount, partnerDiscount, couponDiscount, shipping, total: goods - couponDiscount + shipping }
}
