/**
 * Download openly licensed product photos from Wikimedia Commons into public/images/products.
 * Sources: CC BY-SA / public photos listed below — not scraped shop catalogs.
 */
import fs from "node:fs"
import path from "node:path"
import https from "node:https"
import http from "node:http"

const dir = path.join(process.cwd(), "public", "images", "products")
fs.mkdirSync(dir, { recursive: true })

/** filename on Commons → local basename */
const files = {
  "bullet-1.jpg": "AxisCCTV.jpg",
  "bullet-2.jpg": "Lorex_Wireless_Camera.jpg",
  "bullet-3.jpg": "Closed.circuit.camera.arp.750pix.jpg",
  "bullet-4.jpg": "Security_camera_2.jpg",
  "bullet-5.jpg": "Camera-IMG_1961.JPG",
  "dome-1.jpg": "Bullet_camera_and_Vandal_Dome_camera.jpg",
  "dome-2.jpg": "Ceiling_surveillance_camera_(Unsplash).jpg",
  "dome-3.png": "Axis_ip_dome_cameras.png",
  "dome-4.jpg": "D-Llink-DCS-5211L.jpg",
  "nvr-1.jpg": "Annke_PoE_Network_Video_Recorder_(NVR).jpg",
  "nvr-2.jpg": "Lorex_4K_NVR.jpg",
  "nvr-3.jpg": "Toshiba_NVR16-250_Network_video_recorder.jpg",
  "nvr-4.jpg": "IPCorder_NVR_with_cameras.jpg",
  "drive-1.jpg": "Hard_disk_drive_internal.jpg",
  "drive-2.jpg": "Harddisk-8.jpg",
  "drive-3.jpg": "Wd800.jpg",
  "switch-1.jpg": "Netgear_GS108T.jpg",
  "switch-2.jpg": "Cisco_SG300-28_switch.jpg",
  "switch-3.jpg": "TL-SG108.jpg",
  "cable-1.jpg": "Ethernet_cable_RJ-45.jpg",
  "analog-1.jpg": "CCTV.jpg",
  "analog-2.jpg": "BlueSkyCCTV2.jpg",
  "ptz-1.jpg": "Axis_214_PTZ_Camera.jpg",
}

function get(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http
    const req = lib.get(
      url,
      {
        headers: { "User-Agent": "DidbanCatalogBot/1.0 (local shop seed; CC reuse)" },
        timeout: 60000,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          get(res.headers.location).then(resolve, reject)
          return
        }
        if (res.statusCode !== 200) {
          reject(new Error(`${url} → ${res.statusCode}`))
          res.resume()
          return
        }
        const chunks = []
        res.on("data", (c) => chunks.push(c))
        res.on("end", () => resolve(Buffer.concat(chunks)))
      },
    )
    req.on("error", reject)
  })
}

async function main() {
  const credits = []
  for (const [local, commons] of Object.entries(files)) {
    const out = path.join(dir, local)
    const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(commons)}?width=900`
    try {
      const buf = await get(url)
      if (buf.length < 2000) throw new Error(`too small ${buf.length}`)
      fs.writeFileSync(out, buf)
      console.log("ok", local, buf.length)
      credits.push(`${local} ← File:${commons} (Wikimedia Commons)`)
    } catch (err) {
      console.warn("skip", local, String(err.message || err))
      if (fs.existsSync(out)) console.warn("  keeping previous file")
    }
  }
  fs.writeFileSync(path.join(dir, "CREDITS.txt"), credits.join("\n") + "\n", "utf8")
  console.log("done", dir)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
