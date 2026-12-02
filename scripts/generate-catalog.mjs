/**
 * Builds 500+ CCTV catalog with FA/EN names, technical models, discounts, optional local photos.
 * Run: node scripts/fetch-product-images.mjs && node scripts/generate-catalog.mjs
 */
import fs from "node:fs"
import path from "node:path"

const outTs = path.join(process.cwd(), "lib", "generated-products.ts")
const imgDir = path.join(process.cwd(), "public", "images", "products")
const manifestPath = path.join(imgDir, "manifest.json")
const imageManifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : {}
const dahuaIpPath = path.join(process.cwd(), "lib", "dahua-ip-iran.json")
const dahuaIpIran = fs.existsSync(dahuaIpPath)
  ? JSON.parse(fs.readFileSync(dahuaIpPath, "utf8")).models || []
  : []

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
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const ri = (min, max) => Math.floor(rand() * (max - min + 1)) + min
const roundPrice = (n) => Math.round(n / 10_000) * 10_000

const brandEn = {
  داهوا: "Dahua",
  "هایک‌ویژن": "Hikvision",
  "یونی‌ویو": "Uniview",
  تیاندی: "Tiandy",
  اکسیس: "Axis",
  هایلوک: "Hilook",
  مکسرون: "Maxron",
  جوسان: "Jusan",
  "وسترن دیجیتال": "Western Digital",
  سیگیت: "Seagate",
  توشیبا: "Toshiba",
  سینولوژی: "Synology",
  "تی‌پی‌لینک": "TP-Link",
  میکروتیک: "MikroTik",
  "یوبیکوئیتی": "Ubiquiti",
  "دی‌لینک": "D-Link",
  سیسکو: "Cisco",
  "نت‌گیر": "NETGEAR",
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

/** Only assign image when a local official packshot file exists (from manifest). */
function localImage(poolKey, index) {
  const pool = imageManifest[poolKey] || []
  if (!pool.length) return undefined
  const rel = pool[index % pool.length] // e.g. /images/products/foo.jpg
  const file = path.basename(rel)
  if (!fs.existsSync(path.join(imgDir, file))) return undefined
  return rel
}

const products = []
let id = 1

function add(p) {
  const discountPct = 1 + Math.floor(rand() * 15)
  const price = roundPrice(p.basePrice * (1 - discountPct / 100))
  const oldPrice = roundPrice(p.basePrice)
  products.push({
    id: id++,
    name: p.name,
    nameEn: p.nameEn,
    brand: p.brand,
    category: p.category,
    price,
    oldPrice,
    badge: `${discountPct}٪ تخفیف`,
    kind: p.kind,
    color: pick(colors),
    image: p.image,
    specs: p.specs,
    rating: Math.round((4.2 + rand() * 0.8) * 10) / 10,
    reviews: ri(12, 220),
    stock: ri(3, 48),
    sku: p.sku,
    model: p.model,
    features: p.features,
    details: p.details,
    desc: p.desc,
    designerRole: p.designerRole,
    channels: p.channels,
    capacityTb: p.capacityTb,
    ports: p.ports,
    nightColor: p.nightColor,
    cameraType: p.cameraType,
  })
}

function modelCode(prefix, i) {
  return `${prefix}-${String(1000 + i).padStart(4, "0")}`
}

// ---- IP cameras (~180) ----
const ipMp = [2, 4, 5, 8]
const ipLens = [
  { fa: "۲٫۸ میلی‌متر", en: "2.8mm" },
  { fa: "۳٫۶ میلی‌متر", en: "3.6mm" },
  { fa: "۶ میلی‌متر", en: "6mm" },
  { fa: "۲٫۷–۱۳٫۵ میلی‌متر", en: "2.7–13.5mm varifocal" },
]
const ipForms = [
  { label: "بولت", labelEn: "Bullet", kind: "bullet", cameraType: "bullet", pool: "bullet", prefix: "IPC-HFW" },
  { label: "دام", labelEn: "Dome", kind: "dome", cameraType: "dome", pool: "dome", prefix: "IPC-HDW" },
  { label: "کیوب", labelEn: "Cube", kind: "dome", cameraType: "cube", pool: "dome", prefix: "IPC-CUB" },
  { label: "PTZ", labelEn: "PTZ", kind: "dome", cameraType: "ptz", pool: "ptz", prefix: "SD5A" },
]
for (let i = 0; i < 180; i++) {
  const brand = pick(brands.ip)
  const be = brandEn[brand]
  const form = pick(ipForms)
  const mp = pick(ipMp)
  const lens = pick(ipLens)
  const nightColor = rand() > 0.45
  const poe = rand() > 0.2
  const ai = rand() > 0.55
  const mic = rand() > 0.5
  const wdr = rand() > 0.4
  const series = ["Pro", "Lite", "ColorVu", "AcuSense", "EasyIP", "Turbo"][i % 6]
  const model = `${be.replace(/\s/g, "")}-${form.prefix}${mp * 100}${String.fromCharCode(65 + (i % 6))}`
  const sku = modelCode(`IP${form.cameraType[0].toUpperCase()}`, i)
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
  add({
    name: `دوربین IP ${form.label} ${brand} ${mp}MP ${series}`,
    nameEn: `${be} ${form.labelEn} IP Camera ${mp}MP ${series} (${model})`,
    brand,
    category: "دوربین تحت شبکه IP",
    basePrice: base,
    kind: form.kind,
    image: localImage(form.cameraType === "ptz" ? "ptz" : form.pool, i),
    specs: `${mp}MP · ${nightColor ? "Full-color night" : "IR"} · ${poe ? "PoE" : "12V"} · ${model}`,
    features,
    model,
    details: [
      ["مدل فنی", model],
      ["رزولوشن", `${mp} مگاپیکسل / ${mp >= 8 ? "4K UHD" : `${mp * 1080}p کلاس`}`],
      ["سنسور", mp >= 5 ? '۱/۲٫۷" CMOS' : '۱/۲٫۸" CMOS'],
      ["لنز", `${lens.fa} (${lens.en})`],
      ["دید در شب", nightColor ? "رنگی Full-color تا ۳۰ متر" : "IR تا ۳۰–۵۰ متر"],
      ["WDR", wdr ? "۱۲۰ dB True WDR" : "DWDR"],
      [" فشرده‌سازی", "H.265+ / H.264"],
      ["شبکه", "ONVIF Profile S/G · RTSP"],
      ["تغذیه", poe ? "PoE IEEE 802.3af / ۱۲V DC" : "۱۲V DC"],
      ["استاندارد بدنه", features.includes("IP67") ? "IP67" : "IP66"],
      ["صدا", mic ? "میکروفون داخلی" : "ندارد"],
      ["تحلیل هوشمند", ai ? "تشخیص انسان/خودرو" : "تشخیص حرکت"],
    ],
    desc: `دوربین تحت شبکه ${form.label} ${brand} مدل ${model} مناسب ${pick(["ورودی", "پارکینگ", "مغازه", "راهرو", "محوطه"])} با کیفیت ${mp} مگاپیکسل.`,
    sku,
    designerRole: "camera_ip",
    nightColor,
    cameraType: form.cameraType,
  })
}

// ---- Analog (~100) ----
const analogTech = [
  { fa: "HDCVI", en: "HDCVI" },
  { fa: "HDTVI", en: "HDTVI" },
  { fa: "AHD", en: "AHD" },
  { fa: "CVBS", en: "CVBS" },
]
for (let i = 0; i < 100; i++) {
  const brand = pick(brands.analog)
  const be = brandEn[brand]
  const form = pick([
    { label: "بولت", labelEn: "Bullet", kind: "bullet" },
    { label: "دام", labelEn: "Dome", kind: "dome" },
  ])
  const mp = pick([2, 5, 8])
  const tech = pick(analogTech)
  const nightColor = rand() > 0.6
  const model = `${be.replace(/\s/g, "")}-HAC-${form.kind === "bullet" ? "HFW" : "HDW"}${mp}00${10 + (i % 40)}`
  const base = 1_450_000 + mp * 280_000 + (nightColor ? 250_000 : 0) + ri(0, 300_000)
  const features = []
  if (nightColor) features.push("رنگی در شب")
  if (rand() > 0.25) features.push("IP67")
  add({
    name: `دوربین آنالوگ ${form.label} ${brand} ${mp}MP ${tech.fa}`,
    nameEn: `${be} ${form.labelEn} Analog Camera ${mp}MP ${tech.en} (${model})`,
    brand,
    category: "دوربین آنالوگ",
    basePrice: base,
    kind: form.kind,
    image: localImage("analog", i),
    specs: `${mp}MP · ${tech.en} · ${nightColor ? "Full-color" : "IR"} · ${model}`,
    features,
    model,
    details: [
      ["مدل فنی", model],
      ["رزولوشن", `${mp} مگاپیکسل`],
      ["فناوری", `${tech.fa} / ${tech.en}`],
      ["لنز", pick(["۳٫۶ میلی‌متر (3.6mm)", "۲٫۸ میلی‌متر (2.8mm)"])],
      ["خروجی ویدئو", "BNC کواکسیال · CVBS همزمان"],
      ["تغذیه", "۱۲V DC ±۱۰٪"],
      ["دید در شب", nightColor ? "رنگی تا ۲۰ متر" : "IR تا ۳۰ متر"],
      ["استاندارد", features.includes("IP67") ? "IP67" : "IP66"],
    ],
    desc: `دوربین ${tech.fa} ${brand} مدل ${model} برای ارتقای سیستم‌های DVR آنالوگ HD.`,
    sku: modelCode("AN", i),
    designerRole: "camera_analog",
    nightColor,
    cameraType: form.label === "بولت" ? "bullet" : "dome",
  })
}

// ---- NVR (~60) ----
const nvrCh = [4, 8, 16, 32]
for (let i = 0; i < 60; i++) {
  const brand = pick(brands.nvr)
  const be = brandEn[brand]
  const ch = pick(nvrCh)
  const poe = rand() > 0.35
  const bays = ch >= 16 ? 2 : 1
  const model = `${be.replace(/\s/g, "")}-NVR${ch}${poe ? "P" : ""}-${4000 + (i % 99)}`
  const base = 3_200_000 + ch * 420_000 + (poe ? ch * 90_000 : 0) + bays * 400_000 + ri(0, 500_000)
  const features = ["4K"]
  if (poe) features.push("PoE")
  if (rand() > 0.4) features.push("هوش مصنوعی")
  add({
    name: `NVR ${brand} ${ch} کانال${poe ? " PoE" : ""}`,
    nameEn: `${be} ${ch}CH Network Video Recorder${poe ? " PoE" : ""} (${model})`,
    brand,
    category: "دستگاه NVR",
    basePrice: base,
    kind: "nvr",
    image: localImage("nvr", i),
    specs: `${ch}CH · ${poe ? "PoE" : "Non-PoE"} · ${bays} HDD · ${model}`,
    features,
    model,
    details: [
      ["مدل فنی", model],
      ["کانال IP", `${ch} کانال`],
      ["پهنای باند ورودی", `${Math.max(40, ch * 8)} Mbps`],
      ["پورت PoE", poe ? `${Math.min(ch, 16)}× 802.3af/at` : "ندارد"],
      ["اسلات هارد", `${bays}× SATA تا ${bays === 1 ? 10 : 16}TB`],
      ["خروجی نمایش", "HDMI 4K · VGA"],
      ["فشرده‌سازی", "H.265+ / H.264"],
      ["شبکه", "ONVIF · RTSP · P2P"],
      ["خروجی هشدار", ch >= 8 ? "۴ ورودی / ۲ خروجی" : "۲ ورودی / ۱ خروجی"],
    ],
    desc: `دستگاه NVR ${ch} کاناله ${brand} مدل ${model} برای سیستم‌های تحت شبکه.`,
    sku: modelCode(`NVR${ch}`, i),
    designerRole: "nvr",
    channels: ch,
  })
}

// ---- DVR (~50) ----
for (let i = 0; i < 50; i++) {
  const brand = pick(brands.dvr)
  const be = brandEn[brand]
  const ch = pick([4, 8, 16])
  const model = `${be.replace(/\s/g, "")}-XVR${ch}04-${2000 + i}`
  const base = 2_400_000 + ch * 310_000 + ri(0, 350_000)
  add({
    name: `DVR ${brand} ${ch} کانال هیبرید`,
    nameEn: `${be} ${ch}CH Hybrid DVR/XVR (${model})`,
    brand,
    category: "دستگاه DVR",
    basePrice: base,
    kind: "nvr",
    image: localImage("dvr", i),
    specs: `${ch}CH Hybrid · HDCVI/AHD/TVI/CVBS · ${model}`,
    features: ["4K"],
    model,
    details: [
      ["مدل فنی", model],
      ["کانال آنالوگ HD", `${ch} کانال`],
      ["پشتیبانی IP", `تا ${ch} کانال (با کاهش آنالوگ)`],
      ["فناوری‌ها", "HDCVI / HDTVI / AHD / CVBS"],
      ["اسلات هارد", ch >= 16 ? "۲× SATA" : "۱× SATA"],
      ["خروجی", "HDMI · VGA · BNC"],
      ["فشرده‌سازی", "H.265+"],
    ],
    desc: `دستگاه DVR هیبرید ${brand} مدل ${model} برای دوربین‌های آنالوگ HD و ترکیب با IP.`,
    sku: modelCode(`DVR${ch}`, i),
    designerRole: "dvr",
    channels: ch,
  })
}

// ---- Storage (~50) ----
const tbs = [1, 2, 4, 6, 8, 10, 12, 16, 18, 20]
for (let i = 0; i < 50; i++) {
  const brand = pick(brands.drive)
  const be = brandEn[brand]
  const tb = pick(tbs)
  const series = brand.includes("وسترن") ? "Purple" : brand.includes("سیگیت") ? "SkyHawk" : "Surveillance"
  const model = brand.includes("وسترن")
    ? `WD${tb * 10}PURZ`
    : brand.includes("سیگیت")
      ? `ST${tb}000VX016`
      : `${be.replace(/\s/g, "")}-SATA-${tb}T`
  const base = 1_100_000 + tb * 1_050_000 + ri(0, 200_000)
  add({
    name: `هارد نظارتی ${brand} ${tb}TB ${series}`,
    nameEn: `${be} ${tb}TB ${series} Surveillance HDD (${model})`,
    brand,
    category: "هارد و ذخیره‌سازی",
    basePrice: base,
    kind: "drive",
    image: localImage("drive", i),
    specs: `${tb}TB · 5400–7200RPM · ${series} · ${model}`,
    features: [],
    model,
    details: [
      ["مدل فنی", model],
      ["ظرفیت", `${tb} ترابایت`],
      ["فرم‌فکتور", '۳٫۵ اینچ SATA III'],
      ["سری", series],
      ["بار کاری", "۱۸۰–۵۵۰ TB/year (نظارتی)"],
      ["کاربرد", "NVR/DVR ضبط ۲۴/۷"],
      ["گارانتی", "۱۲ تا ۳۶ ماه"],
    ],
    desc: `هارد نظارتی ${brand} مدل ${model} برای ضبط مداوم دوربین‌های مداربسته.`,
    sku: modelCode(`HDD${tb}`, i),
    designerRole: "drive",
    capacityTb: tb,
  })
}

// ---- Networking to 520+ ----
const netKinds = [
  {
    role: "switch_poe",
    pool: "switch_poe",
    name: (p, w, be) => ({ fa: `سوئیچ PoE ${p} پورت ${w}W ${be}`, en: `${be} ${p}-Port Gigabit PoE Switch ${w}W` }),
    ports: [4, 8, 16, 24],
    base: (p) => 1_200_000 + p * 95_000,
  },
  {
    role: "switch",
    pool: "switch",
    name: (p, _w, be) => ({ fa: `سوئیچ گیگابیت ${p} پورت ${be}`, en: `${be} ${p}-Port Gigabit Switch` }),
    ports: [5, 8, 16, 24],
    base: (p) => 700_000 + p * 55_000,
  },
  {
    role: "cable",
    pool: "cable",
    name: (_p, _w, be) => {
      const m = pick([100, 305])
      return { fa: `کابل شبکه Cat6 حلقه ${m} متر ${be}`, en: `${be} Cat6 UTP Cable ${m}m Reel` }
    },
    ports: [0],
    base: () => 840_000 + ri(0, 400_000),
  },
  {
    role: "accessory",
    pool: "accessory",
    name: (_p, _w, be) => {
      const items = [
        { fa: `آداپتور ۱۲V ۵A ${be}`, en: `${be} 12V 5A Power Adapter` },
        { fa: `جک RJ45 ضدآب ${be}`, en: `${be} Waterproof RJ45 Coupler` },
        { fa: `پاور باکس دوربین ${be}`, en: `${be} Camera Power Box` },
        { fa: `رک دیواری ۶ یونیت ${be}`, en: `${be} 6U Wall-Mount Rack` },
      ]
      return pick(items)
    },
    ports: [0],
    base: () => 350_000 + ri(0, 900_000),
  },
]
while (products.length < 520) {
  const brand = pick(brands.net)
  const be = brandEn[brand]
  const kind = pick(netKinds)
  const ports = pick(kind.ports)
  const watt = ports ? ports * 15 : 0
  const names = kind.name(ports || 8, watt, be)
  const model =
    kind.role === "switch_poe"
      ? `${be.replace(/\s/g, "")}-SG${ports}0P`
      : kind.role === "switch"
        ? `${be.replace(/\s/g, "")}-SG${ports}00`
        : kind.role === "cable"
          ? `${be.replace(/\s/g, "")}-CAT6-${pick([100, 305])}`
          : `${be.replace(/\s/g, "")}-ACC-${products.length}`
  const features = kind.role === "switch_poe" ? ["PoE"] : []
  add({
    name: names.fa,
    nameEn: `${names.en} (${model})`,
    brand,
    category: "تجهیزات شبکه",
    basePrice: kind.base(ports || 8),
    kind: "nvr",
    image: localImage(kind.pool, products.length),
    specs: kind.role.startsWith("switch") ? `${ports} Port · ${kind.role === "switch_poe" ? "PoE" : "Non-PoE"} · ${model}` : `${model}`,
    features,
    model,
    details:
      kind.role === "cable"
        ? [
            ["مدل فنی", model],
            ["نوع", "Cat6 UTP 23AWG"],
            ["امپدانس", "۱۰۰ Ω"],
            ["کاربرد", "PoE / دوربین IP"],
          ]
        : kind.role.startsWith("switch")
          ? [
              ["مدل فنی", model],
              ["پورت", `${ports}× 10/100/1000`],
              ["PoE", kind.role === "switch_poe" ? `بودجه ${watt}W` : "ندارد"],
              ["سوئیچینگ", `${ports * 2} Gbps`],
              ["نصب", "دسکتاپ / رک"],
            ]
          : [
              ["مدل فنی", model],
              ["کاربرد", "نصب و راه‌اندازی سیستم نظارتی"],
            ],
    desc: `تجهیز شبکه ${brand} مدل ${model} مناسب زیرساخت دوربین مداربسته.`,
    sku: modelCode("NET", products.length),
    designerRole: kind.role,
    ports: ports || undefined,
  })
}

/** Replace synthetic Dahua IP SKUs with Iran-verified real models (preserves product ids / RNG). */
function applyVerifiedDahuaIp() {
  if (!dahuaIpIran.length) return 0
  const formMap = {
    bullet: { label: "بولت", labelEn: "Bullet", kind: "bullet", pool: "bullet" },
    dome: { label: "دام", labelEn: "Dome", kind: "dome", pool: "dome" },
    ptz: { label: "PTZ", labelEn: "PTZ", kind: "dome", pool: "ptz" },
  }
  let i = 0
  let updated = 0
  for (const p of products) {
    if (p.brand !== "داهوا" || p.designerRole !== "camera_ip") continue
    const real = dahuaIpIran[i % dahuaIpIran.length]
    i++
    const form = formMap[real.form] || formMap.bullet
    const features = ["IP67"]
    if (real.poe) features.push("PoE")
    if (real.mic) features.push("میکروفون")
    if (real.ai) features.push("هوش مصنوعی")
    if (real.nightColor) features.push("رنگی در شب")
    if (real.mp >= 8) features.push("4K")
    const discountPct = 1 + Math.floor(rand() * 12)
    const price = roundPrice(real.basePrice * (1 - discountPct / 100))
    const oldPrice = roundPrice(real.basePrice)
    p.name = `دوربین IP ${form.label} داهوا ${real.mp}MP ${real.series}`
    p.nameEn = `Dahua ${form.labelEn} IP Camera ${real.mp}MP ${real.series} (${real.model})`
    p.kind = form.kind
    p.cameraType = real.form
    p.model = real.model
    p.specs = `${real.mp}MP · ${real.nightColor ? "Full-color night" : "IR"} · ${real.poe ? "PoE" : "12V"} · ${real.model}`
    p.features = features
    p.nightColor = !!real.nightColor
    p.badge = `${discountPct}٪ تخفیف`
    p.price = price
    p.oldPrice = oldPrice
    p.image = localImage(real.form === "ptz" ? "ptz" : form.pool, updated)
    p.details = [
      ["مدل فنی", real.model],
      ["سری", real.series],
      ["رزولوشن", `${real.mp} مگاپیکسل`],
      ["سنسور", real.mp >= 5 ? '۱/۲٫۷" CMOS' : '۱/۲٫۸" CMOS'],
      ["لنز", `${real.lensFa} (${real.lensEn})`],
      ["دید در شب", real.nightColor ? `رنگی Full-color تا ${real.irM} متر` : `IR تا ${real.irM} متر`],
      ["WDR", real.wdr],
      [" فشرده‌سازی", "H.265+ / H.264"],
      ["شبکه", "ONVIF Profile S/G · RTSP"],
      ["تغذیه", real.poe ? "PoE IEEE 802.3af / ۱۲V DC" : "۱۲V DC"],
      ["استاندارد بدنه", real.ip],
      ["صدا", real.mic ? "میکروفون داخلی" : "ندارد"],
      ["تحلیل هوشمند", real.ai ? "Tripwire / Intrusion (انسان/خودرو در سری WizSense)" : "تشخیص حرکت"],
    ]
    p.desc = `دوربین تحت شبکه ${form.label} داهوا مدل ${real.model}؛ مشخصات مطابق کاتالوگ رسمی و موجودی بازار ایران.`
    updated++
  }
  return updated
}

const dahuaIpUpdated = applyVerifiedDahuaIp()

const meta = {
  count: products.length,
  withImage: products.filter((p) => p.image).length,
  categories: [...new Set(products.map((p) => p.category))],
  dahuaIpVerified: dahuaIpUpdated,
}

const body = `/* Auto-generated by scripts/generate-catalog.mjs — do not edit by hand. */
import type { Product } from "@/lib/data"

export type CatalogProduct = Product & {
  nameEn?: string
  model?: string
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
console.log("wrote", outTs, meta)
