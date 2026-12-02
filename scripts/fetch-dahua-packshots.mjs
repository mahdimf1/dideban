/**
 * Additive Dahua packshot fetch (does not wipe existing images).
 * Official CDN + authorized Iran dealer studio shots only.
 */
import fs from "node:fs"
import path from "node:path"
import https from "node:https"
import http from "node:http"
import { execFileSync } from "node:child_process"

const dir = path.join(process.cwd(), "public", "images", "products")
fs.mkdirSync(dir, { recursive: true })

const SOURCES = [
  {
    file: "dahua-bullet-hfw1230sp.jpg",
    url: "https://digidahua.com/wp-content/uploads/2020/07/DH-IPC-HFW1230SP.jpg",
    source: "digidahua.com (authorized Iran dealer) DH-IPC-HFW1230SP packshot",
    roles: ["bullet", "camera_ip"],
  },
  {
    file: "dahua-network-cameras.png",
    url: "https://materialfile.dahuasecurity.com/new_uploads_formal/image/20260311/Network_Cameras_2.png",
    source: "materialfile.dahuasecurity.com official Network Cameras category packshot",
    roles: ["bullet", "dome", "camera_ip", "ptz"],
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

function resizeSquare(srcPath, destPath) {
  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${srcPath.replace(/'/g, "''")}')
$w = $src.Width; $h = $src.Height
if ($w -lt 180 -or $h -lt 180) { $src.Dispose(); throw 'too_small' }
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
  return execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], {
    encoding: "utf8",
    timeout: 60000,
  }).trim()
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function main() {
  const creditsPath = path.join(dir, "CREDITS.txt")
  const manifestPath = path.join(dir, "manifest.json")
  const credits = fs.existsSync(creditsPath) ? fs.readFileSync(creditsPath, "utf8").trimEnd() : ""
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {}
  const creditLines = [credits]

  for (const item of SOURCES) {
    const raw = path.join(dir, `raw-${item.file}`)
    const finalName = item.file.replace(/\.(png|webp)$/i, ".jpg")
    const finalPath = path.join(dir, finalName)
    try {
      const buf = await get(item.url)
      if (buf.length < 5000) throw new Error(`too_small_bytes ${buf.length}`)
      fs.writeFileSync(raw, buf)
      const info = resizeSquare(raw, finalPath)
      fs.unlinkSync(raw)
      console.log("OK", finalName, info)
      creditLines.push(`${finalName} ← ${item.source}`)
      creditLines.push(`  roles: ${item.roles.join(", ")}`)
      for (const role of item.roles) {
        if (!manifest[role]) manifest[role] = []
        const rel = `/images/products/${finalName}`
        if (!manifest[role].includes(rel)) manifest[role].unshift(rel)
      }
    } catch (err) {
      console.warn("SKIP", item.file, String(err.message || err).slice(0, 120))
      if (fs.existsSync(raw)) fs.unlinkSync(raw)
    }
    await sleep(1500)
  }

  fs.writeFileSync(creditsPath, creditLines.filter(Boolean).join("\n") + "\n", "utf8")
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8")
  console.log("updated manifest + CREDITS")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
