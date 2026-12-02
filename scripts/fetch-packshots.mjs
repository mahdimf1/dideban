/**
 * Download official/authorized catalog packshots only.
 * Resize to 800x800; reject tiny icons / bad aspect ratios.
 * Mapping honesty documented in public/images/products/CREDITS.txt
 */
import fs from "node:fs"
import path from "node:path"
import https from "node:https"
import http from "node:http"
import { execFileSync } from "node:child_process"

const dir = path.join(process.cwd(), "public", "images", "products")
fs.mkdirSync(dir, { recursive: true })

/** Curated official OEM / brand CDN packshots (studio product images). */
const SOURCES = [
  // Axis Communications — official product packshots
  {
    file: "axis-bullet-m2035.png",
    url: "https://www.axis.com/sites/axis/files/2022-03/1600_m2035-m2036-white-angle-left-2110.png",
    source: "axis.com Axis M2035-LE packshot",
    roles: ["bullet", "camera_ip", "analog"],
  },
  {
    file: "axis-dome-m3085.png",
    url: "https://www.axis.com/sites/axis/files/2026-06/m3085v_ceiling_front_2112_5000x5000_Productimagewithcropping.png",
    source: "axis.com Axis M3085-V dome packshot",
    roles: ["dome", "camera_ip"],
  },
  // TP-Link — official static CDN
  {
    file: "tplink-sg1008p.jpg",
    url: "https://static.tp-link.com/TL-SG1008P_UN_3.0_02-_large_1594110710131m.jpg",
    source: "tp-link.com TL-SG1008P product image",
    roles: ["switch_poe", "switch"],
  },
  // Western Digital — official store asset
  {
    file: "wd-purple.png",
    url: "https://www.westerndigital.com/content/dam/store/en-us/assets/products/internal-storage/wd-purple-sata-hdd/gallery/wd-purple-surveillance-hard-drive-1tb.png",
    source: "westerndigital.com WD Purple surveillance HDD",
    roles: ["drive"],
  },
  // Seagate — official product assets
  {
    file: "seagate-skyhawk.png",
    url: "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/products/surveillance-drives/skyhawk-hard-drive/_shared/images/skyhawk-8tb-front-600x600.png",
    source: "seagate.com SkyHawk 8TB front packshot",
    roles: ["drive"],
  },
  {
    file: "seagate-skyhawk-alt.png",
    url: "https://www.seagate.com/content/dam/seagate/assets/products/video-analytics-drives/skyhawk-hard-drive/images/skyhawk-hard-drive.png",
    source: "seagate.com SkyHawk product render",
    roles: ["drive"],
  },
  // Dahua Technology — material CDN product/accessory packshots
  {
    file: "dahua-device-1.png",
    url: "https://material.dahuasecurity.com/uploads/image/20230529/1_0_01_36_14410_22734750_crop.png",
    source: "material.dahuasecurity.com product crop packshot",
    roles: ["nvr", "dvr", "ptz"],
  },
  {
    file: "dahua-device-2.png",
    url: "https://material.dahuasecurity.com/uploads/image/20230713/1_0_01_02_11318_61726474.png",
    source: "material.dahuasecurity.com product packshot",
    roles: ["nvr", "dvr", "accessory"],
  },
  {
    file: "dahua-alarm.png",
    url: "https://material.dahuasecurity.com/uploads/image/20230529/HY-ASD420B1.png",
    source: "material.dahuasecurity.com HY-ASD420B1 packshot",
    roles: ["accessory"],
  },
]

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

function get(url, referer) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http
    const req = lib.get(
      url,
      {
        headers: {
          "User-Agent": UA,
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
          Referer: referer || new URL(url).origin + "/",
        },
        timeout: 60000,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          get(res.headers.location, referer).then(resolve, reject)
          return
        }
        if (res.statusCode !== 200) {
          reject(new Error(`${res.statusCode}`))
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

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

/** Resize/crop to 800x800 using PowerShell System.Drawing (no sharp dep). */
function resizeSquare(srcPath, destPath) {
  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${srcPath.replace(/'/g, "''")}')
$w = $src.Width; $h = $src.Height
if ($w -lt 200 -or $h -lt 200) { $src.Dispose(); throw 'too_small' }
$ratio = [double]$w / [double]$h
if ($ratio -lt 0.7 -or $ratio -gt 1.45) { $src.Dispose(); throw 'bad_aspect' }
$size = 800
$bmp = New-Object System.Drawing.Bitmap $size, $size
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::White)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$scale = [Math]::Min($size / $w, $size / $h)
$nw = [int]($w * $scale); $nh = [int]($h * $scale)
$x = [int](($size - $nw) / 2); $y = [int](($size - $nh) / 2)
$g.DrawImage($src, $x, $y, $nw, $nh)
$bmp.Save('${destPath.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Jpeg)
$g.Dispose(); $bmp.Dispose(); $src.Dispose()
Write-Output "ok $w x $h"
`
  const out = execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], {
    encoding: "utf8",
    timeout: 60000,
  })
  return out.trim()
}

async function main() {
  // Remove leftover ambient / invalid files first
  for (const f of fs.readdirSync(dir)) {
    if (f === "CREDITS.txt" || f === "manifest.json") continue
    fs.unlinkSync(path.join(dir, f))
  }

  const credits = [
    "Official / brand-CDN catalog packshots only (studio product images).",
    "Assigned to SKUs by form-factor / category family — not always the exact SKU photo (documented honesty).",
    "If no valid packshot exists for a role, product.image stays unset → CSS-art fallback.",
    "",
  ]
  const manifest = {}

  for (const item of SOURCES) {
    const raw = path.join(dir, `raw-${item.file}`)
    const finalName = item.file.replace(/\.(png|webp)$/i, ".jpg")
    const finalPath = path.join(dir, finalName)
    try {
      const buf = await get(item.url)
      if (buf.length < 8000) throw new Error(`too_small_bytes ${buf.length}`)
      fs.writeFileSync(raw, buf)
      const info = resizeSquare(raw, finalPath)
      fs.unlinkSync(raw)
      const size = fs.statSync(finalPath).size
      console.log("OK", finalName, info, size)
      credits.push(`${finalName} ← ${item.source}`)
      credits.push(`  roles: ${item.roles.join(", ")}`)
      for (const role of item.roles) {
        if (!manifest[role]) manifest[role] = []
        manifest[role].push(`/images/products/${finalName}`)
      }
    } catch (err) {
      console.warn("SKIP", item.file, String(err.message || err).slice(0, 120))
      if (fs.existsSync(raw)) fs.unlinkSync(raw)
    }
    await sleep(1500)
  }

  fs.writeFileSync(path.join(dir, "CREDITS.txt"), credits.join("\n") + "\n", "utf8")
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8")
  console.log("manifest roles", Object.keys(manifest).map((k) => `${k}:${manifest[k].length}`).join(" "))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
