import { generatedProducts, type CatalogProduct } from "@/lib/generated-products"

export type ProductKind = "bullet" | "dome" | "nvr" | "drive"

export type Product = {
  id: number
  name: string
  brand: string
  category: string
  price: number
  oldPrice?: number
  badge: string
  kind: ProductKind
  color: string
  /** Optional real product photo; ProductArtwork falls back to CSS art when missing. */
  image?: string
  specs: string
  rating: number
  reviews: number
  stock: number
  sku: string
  features: string[]
  details: [string, string][]
  desc: string
}

/** Optional demo photos by kind. Empty = CSS art fallback (faster LCP). */
export const productKindImages: Partial<Record<ProductKind, string>> = {}

export const featureFilters = ["رنگی در شب", "IP67", "میکروفون", "PoE", "4K", "هوش مصنوعی"]

export const categoryList = [
  "دوربین تحت شبکه IP",
  "دوربین آنالوگ",
  "دستگاه NVR",
  "دستگاه DVR",
  "هارد و ذخیره‌سازی",
  "تجهیزات شبکه",
]

export const products: CatalogProduct[] = generatedProducts

// ---------- Admin demo data ----------
type Row = Record<string, string | number>

export const adminOrders: Row[] = [
  { id: "ORD-2841", customer: "آرمان رضایی", product: "دوربین داهوا ۵ مگاپیکسل", amount: 12850000, status: "در حال ارسال", city: "تهران", date: "امروز، ۱۰:۴۲" },
  { id: "ORD-2840", customer: "نگار محمدی", product: "دستگاه NVR هشت کانال", amount: 8420000, status: "پرداخت شده", city: "اصفهان", date: "امروز، ۱۰:۱۸" },
  { id: "ORD-2839", customer: "پارسا کریمی", product: "پکیج نظارتی ۴ کاناله", amount: 24600000, status: "در انتظار پرداخت", city: "شیراز", date: "امروز، ۰۹:۵۵" },
  { id: "ORD-2838", customer: "سارا احمدی", product: "هارد بنفش ۲ ترابایت", amount: 3250000, status: "ارسال شده", city: "تبریز", date: "دیروز، ۱۸:۲۶" },
  { id: "ORD-2837", customer: "شرکت آرین‌تجارت", product: "۱۲ دوربین دام + NVR", amount: 61800000, status: "پرداخت شده", city: "مشهد", date: "دیروز، ۱۴:۰۵" },
  { id: "ORD-2836", customer: "کیوان صادقی", product: "سوئیچ PoE هشت پورت", amount: 2150000, status: "مرجوع شده", city: "رشت", date: "۲ روز پیش" },
]
export const orderTones: Record<string, string> = { "در حال ارسال": "blue", "پرداخت شده": "green", "در انتظار پرداخت": "amber", "ارسال شده": "purple", "مرجوع شده": "red" }

export const adminCustomers: Row[] = [
  { id: "C-1021", name: "آرمان رضایی", type: "مشتری عادی", city: "تهران", phone: "۰۹۱۲۱۲۳۴۵۶۷", orders: 5, total: 31200000, level: "طلایی" },
  { id: "C-1020", name: "شرکت آرین‌تجارت", type: "همکار", city: "مشهد", phone: "۰۹۱۵۳۴۵۶۷۸۹", orders: 14, total: 248000000, level: "ویژه" },
  { id: "C-1019", name: "نگار محمدی", type: "مشتری عادی", city: "اصفهان", phone: "۰۹۱۳۴۵۶۷۸۹۰", orders: 2, total: 9800000, level: "نقره‌ای" },
  { id: "C-1018", name: "نصب‌گستر پارس", type: "همکار", city: "شیراز", phone: "۰۹۱۷۸۹۰۱۲۳۴", orders: 9, total: 126500000, level: "ویژه" },
  { id: "C-1017", name: "سارا احمدی", type: "مشتری عادی", city: "تبریز", phone: "۰۹۱۴۵۶۷۸۹۰۱", orders: 1, total: 3250000, level: "برنزی" },
]
export const customerTones: Record<string, string> = { "ویژه": "purple", "طلایی": "amber", "نقره‌ای": "blue", "برنزی": "green" }

export const adminInventory: Row[] = products.slice(0, 40).map((p, i) => ({
  id: p.sku,
  name: p.name,
  warehouse: i % 3 === 0 ? "انبار مرکزی" : i % 3 === 1 ? "انبار تهران" : "انبار شعبه",
  stock: p.stock,
  min: 5,
  price: p.price,
}))

export const adminTransactions: Row[] = [
  { id: "TX-90412", ref: "ORD-2840", method: "درگاه بانکی", amount: 8420000, status: "موفق", date: "امروز، ۱۰:۱۹" },
  { id: "TX-90411", ref: "ORD-2837", method: "پرداخت اقساطی", amount: 61800000, status: "موفق", date: "دیروز، ۱۴:۱۰" },
  { id: "TX-90410", ref: "ORD-2839", method: "درگاه بانکی", amount: 24600000, status: "ناموفق", date: "امروز، ۰۹:۵۷" },
  { id: "TX-90409", ref: "ORD-2836", method: "بازگشت وجه", amount: 2150000, status: "در بررسی", date: "۲ روز پیش" },
  { id: "TX-90408", ref: "ORD-2838", method: "پرداخت در محل", amount: 3250000, status: "موفق", date: "دیروز، ۱۸:۳۰" },
]
export const txTones: Record<string, string> = { "موفق": "green", "ناموفق": "red", "در بررسی": "amber" }

export const adminShipments: Row[] = [
  { id: "SH-5521", order: "ORD-2841", carrier: "تیپاکس", city: "تهران", weight: "۱٫۲ کیلوگرم", tracking: "TP-884210", status: "در مسیر" },
  { id: "SH-5520", order: "ORD-2838", carrier: "پست پیشتاز", city: "تبریز", weight: "۰٫۸ کیلوگرم", tracking: "RR-120044", status: "تحویل شد" },
  { id: "SH-5519", order: "ORD-2837", carrier: "تیپاکس", city: "مشهد", weight: "۱۸ کیلوگرم", tracking: "TP-884199", status: "آماده ارسال" },
  { id: "SH-5518", order: "ORD-2840", carrier: "پیک موتوری", city: "تهران", weight: "۳ کیلوگرم", tracking: "—", status: "در مسیر" },
]
export const shipTones: Record<string, string> = { "در مسیر": "blue", "تحویل شد": "green", "آماده ارسال": "amber" }

export const adminTickets: Row[] = [
  { id: "T-3301", subject: "نصب دوربین در شب تصویر ندارد", customer: "آرمان رضایی", priority: "بالا", status: "باز", date: "امروز" },
  { id: "T-3300", subject: "درخواست پیش‌فاکتور رسمی", customer: "شرکت آرین‌تجارت", priority: "متوسط", status: "در حال بررسی", date: "امروز" },
  { id: "T-3299", subject: "تغییر آدرس ارسال", customer: "نگار محمدی", priority: "کم", status: "بسته شد", date: "دیروز" },
  { id: "T-3298", subject: "اتصال به اپلیکیشن موبایل", customer: "کیوان صادقی", priority: "متوسط", status: "باز", date: "۲ روز پیش" },
]
export const ticketTones: Record<string, string> = { "باز": "amber", "در حال بررسی": "blue", "بسته شد": "green" }

export const adminWarranty: Row[] = [
  { id: "W-801", item: "دوربین بولت داهوا", serial: "DH5MP-22014", customer: "آرمان رضایی", expires: "۱۴۰۷/۰۲/۱۵", status: "فعال" },
  { id: "W-800", item: "NVR هشت کانال", serial: "NV8-77120", customer: "نگار محمدی", expires: "۱۴۰۶/۱۱/۰۱", status: "در حال پیگیری" },
  { id: "W-799", item: "هارد ۴ ترابایت", serial: "ST4-90012", customer: "شرکت آرین‌تجارت", expires: "۱۴۰۵/۰۸/۱۰", status: "منقضی" },
]
export const warrantyTones: Record<string, string> = { "فعال": "green", "در حال پیگیری": "amber", "منقضی": "red" }

export const adminReports: Row[] = [
  { id: "R-01", name: "گزارش فروش ماهانه", range: "آبان ۱۴۰۵", updated: "امروز", format: "Excel" },
  { id: "R-02", name: "گزارش موجودی انبار", range: "لحظه‌ای", updated: "امروز", format: "Excel" },
  { id: "R-03", name: "سود و زیان", range: "فصل پاییز", updated: "دیروز", format: "PDF" },
  { id: "R-04", name: "گزارش مالیات بر ارزش افزوده", range: "آبان ۱۴۰۵", updated: "۳ روز پیش", format: "PDF" },
  { id: "R-05", name: "عملکرد همکاران فروش", range: "۳۰ روز گذشته", updated: "دیروز", format: "Excel" },
]
