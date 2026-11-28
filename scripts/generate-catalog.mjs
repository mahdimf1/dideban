/**
 * Builds a realistic 500+ item CCTV catalog (no scraped photos — CSS art kinds only).
 * Run: node scripts/generate-catalog.mjs
 */
import fs from "node:fs"
import path from "node:path"

const outTs = path.join(process.cwd(), "lib", "generated-products.ts")

/** Deterministic PRNG */
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261128)

function pick(arr) {
  return arr[Math.floor(rand() * arr.length)]
}

function ri(min, max) {
  return Math.floor(rand() * (max - min + 1)) + min
}

function roundPrice(n) {
  return Math.round(n / 10_000) * 10_000
}

const brands = {
  ip: ["داهوا", "هایک‌ویژن", "یونی‌ویو", "تیاندی", "اکسیس", "هایلوک"],
  analog: ["داهوا", "هایک‌ویژن", "هایلوک", "مکسرون", "جوسان"],
  nvr: ["داهوا", "هایک‌ویژن", "یونی‌ویو", "تیاندی"],
  dvr: ["داهوا", "هایک‌ویژن", "هایلوک", "مکسرون"],
  drive: ["وسترن دیجیتال", "سیگیت", "توشیبا", "سینولوژی"],
  net: ["تی‌پی‌لینک", "میکروتیک", "یوبیکوئیتی", "دی‌لینک", "سیسکو", "نت‌گیر"],
}

const colors = ["#eaf1fb", "#edf5f1", "#f2effa", "#eff1f5", "#e9f3f8", "#f0eef9", "#edf0f6", "#eef3f7", "#f5efe8", "#e8f4f2"]

const badges = ["پرفروش", "جدید", "پیشنهاد کارشناس", "موجود در انبار", "گارانتی ۲۴ ماهه", "ویژه همکاران"]

/** @type {import('../lib/data').Product[]} */
const products = []
let id = 1

function add(p) {
  const discountPct = 1 + Math.floor(rand() * 15) // 1..15
  const price = roundPrice(p.basePrice * (1 - discountPct / 100))
  const oldPrice = roundPrice(p.basePrice)
  products.push({
    id: id++,
    name: p.name,
    brand: p.brand,
    category: p.category,
    price,
    oldPrice,
    badge: `${discountPct}٪ تخفیف`,
    kind: p.kind,
    color: pick(colors),
    specs: p.specs,
    rating: Math.round((4.2 + rand() * 0.8) * 10) / 10,
    reviews: ri(12, 220),
    stock: ri(3, 48),
    sku: p.sku,
    features: p.features,
    details: p.details,
    desc: p.desc,
    // designer helpers stored in payload via rest fields
    designerRole: p.designerRole,
    channels: p.channels,
    capacityTb: p.capacityTb,
    ports: p.ports,
    nightColor: p.nightColor,
    cameraType: p.cameraType,
  })
}

// ---- IP cameras (~180) ----
const ipMp = [2, 4, 5, 8]
const ipLens = ["۲٫۸ میلی‌متر", "۳٫۶ میلی‌متر", "۶ میلی‌متر", "۲٫۷–۱۳٫۵ میلی‌متر"]
const ipForms = [
  { label: "بولت", kind: "bullet", cameraType: "bullet" },
  { label: "دام", kind: "dome", cameraType: "dome" },
  { label: "کیوب", kind: "dome", cameraType: "cube" },
  { label: "PTZ", kind: "dome", cameraType: "ptz" },
]
for (let i = 0; i < 180; i++) {
  const brand = pick(brands.ip)
  const form = pick(ipForms)
  const mp = pick(ipMp)
  const nightColor = rand() > 0.45
  const poe = rand() > 0.2
  const ai = rand() > 0.55
  const mic = rand() > 0.5
  const base =
    2_200_000 +
    mp * 380_000 +
    (form.cameraType === "ptz" ? 6_500_000 : 0) +
    (nightColor ? 420_000 : 0) +
    (ai ? 350_000 : 0) +
    (poe ? 180_000 : 0) +
    ri(0, 400_000)
  const features = []
  if (nightColor) features.push("رنگی در شب")
  if (poe) features.push("PoE")
  if (ai) features.push("هوش مصنوعی")
  if (mic) features.push("میکروفون")
  if (mp >= 8) features.push("4K")
  if (rand() > 0.3) features.push("IP67")
  const series = ["Pro", "Lite", "ColorVu", "AcuSense", "EasyIP", "Turbo"][i % 6]
  add({
    name: `دوربین IP ${form.label} ${brand} ${mp}MP ${series}`,
    brand,
    category: "دوربین تحت شبکه IP",
    basePrice: base,
    kind: form.kind,
    specs: `${mp}MP · ${nightColor ? "رنگی در شب" : "IR"} · ${poe ? "PoE" : "۱۲V"}`,
    features,
    details: [
      ["رزولوشن", `${mp} مگاپیکسل`],
      ["نوع", `IP ${form.label}`],
      ["لنز", pick(ipLens)],
      ["دید در شب", nightColor ? "رنگی تا ۳۰ متر" : "IR تا ۳۰–۵۰ متر"],
      ["تغذیه", poe ? "PoE 802.3af" : "۱۲ ولت DC"],
      ["استاندارد", features.includes("IP67") ? "IP67" : "IP66"],
      ["فشرده‌سازی", "H.265+"],
    ],
    desc: `دوربین تحت شبکه ${form.label} ${brand} مناسب ${pick(["ورودی", "پارکینگ", "مغازه", "راهرو", "محوطه"])} با کیفیت ${mp} مگاپیکسل.`,
    sku: `IP-${brand.slice(0, 2).toUpperCase()}-${1000 + i}`,
    designerRole: "camera_ip",
    nightColor,
    cameraType: form.cameraType,
  })
}

// ---- Analog / HD cameras (~100) ----
const analogTech = ["HDCVI", "HDTVI", "AHD", "CVBS"]
for (let i = 0; i < 100; i++) {
  const brand = pick(brands.analog)
  const form = pick([
    { label: "بولت", kind: "bullet" },
    { label: "دام", kind: "dome" },
  ])
  const mp = pick([2, 5, 8])
  const tech = pick(analogTech)
  const nightColor = rand() > 0.6
  const base = 1_450_000 + mp * 280_000 + (nightColor ? 250_000 : 0) + ri(0, 300_000)
  const features = []
  if (nightColor) features.push("رنگی در شب")
  if (rand() > 0.25) features.push("IP67")
  add({
    name: `دوربین آنالوگ ${form.label} ${brand} ${mp}MP ${tech}`,
    brand,
    category: "دوربین آنالوگ",
    basePrice: base,
    kind: form.kind,
    specs: `${mp}MP · ${tech} · ${nightColor ? "رنگی در شب" : "IR"}`,
    features,
    details: [
      ["رزولوشن", `${mp} مگاپیکسل`],
      ["فناوری", tech],
      ["لنز", pick(["۳٫۶ میلی‌متر", "۲٫۸ میلی‌متر"])],
      ["خروجی", "کواکسیال BNC"],
      ["تغذیه", "۱۲ ولت DC"],
    ],
    desc: `دوربین ${tech} ${brand} برای ارتقای سیستم‌های آنالوگ و DVRهای رایج.`,
    sku: `AN-${1000 + i}`,
    designerRole: "camera_analog",
    nightColor,
    cameraType: form.label === "بولت" ? "bullet" : "dome",
  })
}

// ---- NVR (~60) ----
const nvrCh = [4, 8, 16, 32]
for (let i = 0; i < 60; i++) {
  const brand = pick(brands.nvr)
  const ch = pick(nvrCh)
  const poe = rand() > 0.35
  const bays = ch >= 16 ? 2 : 1
  const base = 3_200_000 + ch * 420_000 + (poe ? ch * 90_000 : 0) + bays * 400_000 + ri(0, 500_000)
  const features = ["4K"]
  if (poe) features.push("PoE")
  if (rand() > 0.4) features.push("هوش مصنوعی")
  add({
    name: `NVR ${brand} ${ch} کانال${poe ? " PoE" : ""}`,
    brand,
    category: "دستگاه NVR",
    basePrice: base,
    kind: "nvr",
    specs: `${ch} کانال · ${poe ? "PoE" : "بدون PoE"} · ${bays} هارد`,
    features,
    details: [
      ["کانال", `${ch} کانال IP`],
      ["پورت PoE", poe ? `${Math.min(ch, 16)} پورت` : "ندارد"],
      ["اسلات هارد", `${bays}`],
      ["خروجی", "HDMI 4K / VGA"],
      ["فشرده‌سازی", "H.265+"],
    ],
    desc: `دستگاه ضبط تحت شبکه ${ch} کاناله ${brand} برای سیستم‌های IP.`,
    sku: `NVR-${ch}-${2000 + i}`,
    designerRole: "nvr",
    channels: ch,
  })
}

// ---- DVR (~50) ----
for (let i = 0; i < 50; i++) {
  const brand = pick(brands.dvr)
  const ch = pick([4, 8, 16])
  const base = 2_400_000 + ch * 310_000 + ri(0, 350_000)
  add({
    name: `DVR ${brand} ${ch} کانال هیبرید`,
    brand,
    category: "دستگاه DVR",
    basePrice: base,
    kind: "nvr",
    specs: `${ch} کانال · HDCVI/AHD/TVI · H.265`,
    features: ["4K"],
    details: [
      ["کانال آنالوگ", `${ch}`],
      ["پشتیبانی IP", `تا ${ch} کانال (با کاهش آنالوگ)`],
      ["اسلات هارد", ch >= 16 ? "۲" : "۱"],
      ["خروجی", "HDMI / VGA"],
    ],
    desc: `دستگاه DVR هیبرید ${brand} مناسب دوربین‌های آنالوگ HD و ترکیب با IP.`,
    sku: `DVR-${ch}-${3000 + i}`,
    designerRole: "dvr",
    channels: ch,
  })
}

// ---- Storage (~50) ----
const tbs = [1, 2, 4, 6, 8, 10, 12, 16, 18, 20]
for (let i = 0; i < 50; i++) {
  const brand = pick(brands.drive)
  const tb = pick(tbs)
  const series = brand.includes("وسترن") ? "Purple" : brand.includes("سیگیت") ? "SkyHawk" : "Surveillance"
  const base = 1_100_000 + tb * 1_050_000 + ri(0, 200_000)
  add({
    name: `هارد نظارتی ${brand} ${tb}TB ${series}`,
    brand,
    category: "هارد و ذخیره‌سازی",
    basePrice: base,
    kind: "drive",
    specs: `${tb} ترابایت · ضبط ۲۴/۷ · ${series}`,
    features: [],
    details: [
      ["ظرفیت", `${tb} ترابایت`],
      ["سری", series],
      ["کاربرد", "NVR/DVR ۲۴ ساعته"],
      ["گارانتی", "۱۲ تا ۳۶ ماه"],
    ],
    desc: `هارد مخصوص سیستم‌های نظارتی با تحمل کار مداوم.`,
    sku: `HDD-${tb}T-${4000 + i}`,
    designerRole: "drive",
    capacityTb: tb,
  })
}

// ---- Networking (~70) to reach 500+ ----
const netKinds = [
  { role: "switch_poe", name: (p, w) => `سوئیچ PoE ${p} پورت ${w}W`, ports: [4, 8, 16, 24], base: (p) => 1_200_000 + p * 95_000 },
  { role: "switch", name: (p) => `سوئیچ گیگابیت ${p} پورت`, ports: [5, 8, 16, 24], base: (p) => 700_000 + p * 55_000 },
  { role: "cable", name: () => `کابل شبکه Cat6 حلقه ${pick([100, 305])} متر`, ports: [0], base: () => 840_000 + ri(0, 400_000) },
  { role: "accessory", name: () => pick(["آداپتور ۱۲V ۵A", "جک RJ45 ضدآب", "پاور باکس دوربین", "استابلایزر رک", "رک دیواری ۶ یونیت"]), ports: [0], base: () => 350_000 + ri(0, 900_000) },
]
while (products.length < 520) {
  const brand = pick(brands.net)
  const kind = pick(netKinds)
  const ports = pick(kind.ports)
  const watt = ports ? ports * 15 : 0
  const name =
    kind.role === "switch_poe" ? kind.name(ports, watt) : kind.role === "switch" ? kind.name(ports) : `${kind.name()} ${brand}`
  const features = kind.role === "switch_poe" ? ["PoE"] : []
  add({
    name: kind.role.startsWith("switch") ? `${name} ${brand}` : name,
    brand,
    category: "تجهیزات شبکه",
    basePrice: kind.base(ports || 8),
    kind: "nvr",
    specs:
      kind.role === "switch_poe"
        ? `${ports} پورت · PoE · ${watt}W`
        : kind.role === "switch"
          ? `${ports} پورت گیگابیت`
          : "متعلقات نصب و شبکه",
    features,
    details:
      kind.role === "cable"
        ? [
            ["نوع", "Cat6 UTP"],
            ["کاربرد", "دوربین IP و PoE"],
          ]
        : kind.role.startsWith("switch")
          ? [
              ["پورت", `${ports} پورت`],
              ["PoE", kind.role === "switch_poe" ? "دارد" : "ندارد"],
            ]
          : [["کاربرد", "نصب و راه‌اندازی سیستم"]],
    desc: `تجهیز شبکه مناسب دوربین‌های مداربسته و زیرساخت PoE.`,
    sku: `NET-${5000 + products.length}`,
    designerRole: kind.role,
    ports: ports || undefined,
  })
}

const meta = {
  count: products.length,
  categories: [...new Set(products.map((p) => p.category))],
}

const body = `/* Auto-generated by scripts/generate-catalog.mjs — do not edit by hand. */
import type { Product } from "@/lib/data"

export type CatalogProduct = Product & {
  designerRole?: string
  channels?: number
  capacityTb?: number
  ports?: number
  nightColor?: boolean
  cameraType?: string
}

export const generatedProducts: CatalogProduct[] = ${JSON.stringify(products, null, 2)} as CatalogProduct[]

export const generatedMeta = ${JSON.stringify(meta, null, 2)} as const
`

fs.writeFileSync(outTs, body, "utf8")
console.log("wrote", outTs, "count=", products.length, "categories=", meta.categories.join(" | "))
