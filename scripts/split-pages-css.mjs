import fs from "node:fs"

const src = fs.readFileSync("app/pages.css", "utf8")
// If already modular (only imports), skip re-split of content
if (src.includes("pages-store.css") && !src.includes(".pg-wrap")) {
  console.log("pages.css already modular")
} else {
  const parts = {
    "pages-store": [],
    "pages-admin": [],
    "pages-misc": [],
  }
  let bucket = "pages-store"
  for (const line of src.split("\n")) {
    if (line.includes("/*") && /admin|DataPage|\.dp-/i.test(line)) bucket = "pages-admin"
    else if (line.includes("/*") && /compare|\.cmp-|track|learn|partner|contact|feedback|\.fb-/i.test(line)) {
      bucket = "pages-misc"
    } else if (line.includes("/*") && /Store inner|detail|cart|checkout|tools|install|product/i.test(line)) {
      bucket = "pages-store"
    }
    parts[bucket].push(line)
  }
  fs.mkdirSync("app/styles", { recursive: true })
  for (const [name, lines] of Object.entries(parts)) {
    const body = lines.join("\n").trim()
    if (!body) continue
    fs.writeFileSync(`app/styles/${name}.css`, `${body}\n`)
    console.log(name, `${(Buffer.byteLength(body) / 1024).toFixed(1)}KB`)
  }
  fs.writeFileSync(
    "app/pages.css",
    `/* modular page styles */
@import './styles/pages-store.css';
@import './styles/pages-admin.css';
@import './styles/pages-misc.css';
`,
  )
}

for (const f of [
  "app/styles/store.css",
  "app/styles/admin.css",
  "app/styles/pages-store.css",
  "app/styles/pages-admin.css",
  "app/styles/pages-misc.css",
  "app/globals.css",
]) {
  if (!fs.existsSync(f)) continue
  let c = fs.readFileSync(f, "utf8")
  c = c.replaceAll("font-size:11px", "font-size:12px").replaceAll("font-size:11.5px", "font-size:12px")
  fs.writeFileSync(f, c)
}

console.log("pages.css", `${(fs.statSync("app/pages.css").size / 1024).toFixed(1)}KB`)
console.log("globals.css", `${(fs.statSync("app/globals.css").size / 1024).toFixed(1)}KB`)
