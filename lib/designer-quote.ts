import type { CatalogProduct } from "@/lib/generated-products"

export type DesignerLine = {
  productId: number
  name: string
  price: number
  qty: number
  lineTotal: number
}

function cheapest(list: CatalogProduct[]) {
  return [...list].sort((a, b) => a.price - b.price)[0]
}

function pickCamera(catalog: CatalogProduct[], nightColor: boolean) {
  const pool = catalog.filter(
    (p) => p.designerRole === "camera_ip" && Boolean(p.nightColor) === nightColor && p.cameraType !== "ptz",
  )
  return cheapest(pool.length ? pool : catalog.filter((p) => p.designerRole === "camera_ip"))
}

function pickNvr(catalog: CatalogProduct[], channels: number) {
  const pool = catalog.filter((p) => p.designerRole === "nvr" && (p.channels ?? 0) >= channels)
  return cheapest(pool.length ? pool : catalog.filter((p) => p.designerRole === "nvr"))
}

function pickDrive(catalog: CatalogProduct[], tb: number) {
  const pool = catalog.filter((p) => p.designerRole === "drive" && (p.capacityTb ?? 0) >= tb)
  return cheapest(pool.length ? pool : catalog.filter((p) => p.designerRole === "drive"))
}

function pickSwitch(catalog: CatalogProduct[], ports: number) {
  const pool = catalog.filter((p) => p.designerRole === "switch_poe" && (p.ports ?? 0) >= ports)
  return cheapest(pool.length ? pool : catalog.filter((p) => p.designerRole === "switch_poe"))
}

function pickCable(catalog: CatalogProduct[]) {
  const pool = catalog.filter((p) => p.designerRole === "cable")
  return cheapest(pool.length ? pool : catalog.filter((p) => p.category === "تجهیزات شبکه"))
}

/** Build a system quote from live catalog prices (5% package discount). */
export function buildDesignerQuote(
  catalog: CatalogProduct[],
  opts: { cameraCount: number; nightColor: boolean; recordingDays: number },
) {
  const channels = opts.cameraCount <= 4 ? 4 : opts.cameraCount <= 8 ? 8 : 16
  const tb = opts.recordingDays <= 15 ? 4 : opts.recordingDays <= 30 ? 8 : 16
  const ports = opts.cameraCount <= 4 ? 8 : opts.cameraCount <= 8 ? 16 : 24
  const cableQty = Math.max(1, Math.ceil(opts.cameraCount / 4))

  const camera = pickCamera(catalog, opts.nightColor)
  const nvr = pickNvr(catalog, channels)
  const drive = pickDrive(catalog, tb)
  const sw = pickSwitch(catalog, ports)
  const cable = pickCable(catalog)

  const lines: DesignerLine[] = [
    {
      productId: camera.id,
      name: `${opts.cameraCount}× ${camera.name}`,
      price: camera.price,
      qty: opts.cameraCount,
      lineTotal: camera.price * opts.cameraCount,
    },
    { productId: nvr.id, name: nvr.name, price: nvr.price, qty: 1, lineTotal: nvr.price },
    { productId: drive.id, name: drive.name, price: drive.price, qty: 1, lineTotal: drive.price },
    { productId: sw.id, name: sw.name, price: sw.price, qty: 1, lineTotal: sw.price },
    {
      productId: cable.id,
      name: `${cableQty}× ${cable.name}`,
      price: cable.price,
      qty: cableQty,
      lineTotal: cable.price * cableQty,
    },
  ]

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
  const total = Math.round(subtotal * 0.95)
  return { lines, subtotal, total, discountPct: 5 }
}
