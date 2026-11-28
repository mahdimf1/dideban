import fs from "node:fs"

const globalsPath = "app/globals.css"
let css = fs.readFileSync(globalsPath, "utf8")

// Fix broken import line from prior script
css = css.replace(
  /@import '\.\/styles\/tokens\.css';\\n@import '\.\/styles\/product-art\.css';/,
  `@import './styles/tokens.css';
@import './styles/product-art.css';`,
)

if (!css.includes("product-art.css")) {
  css = css.replace(
    `@import './styles/tokens.css';`,
    `@import './styles/tokens.css';
@import './styles/product-art.css';`,
  )
}

const start = css.indexOf(".bullet-camera")
const endMarker = ".designer-banner"
const end = css.indexOf(endMarker)
if (start !== -1 && end !== -1 && end > start) {
  const art = css.slice(start, end).trim()
  fs.mkdirSync("app/styles", { recursive: true })
  fs.writeFileSync("app/styles/product-art.css", `/* CSS product-art fallbacks */\n${art}\n`)
  css = `${css.slice(0, start)}/* product-art -> styles/product-art.css */\n${css.slice(end)}`
}

// Use surface tokens for common whites
css = css.replaceAll("background:#fff", "background:var(--card)")
css = css.replaceAll("background:#ffffff", "background:var(--card)")
css = css.replaceAll("border-left:1px solid #fff", "border-left:1px solid var(--card)")

// Drop dense dark paint overrides; tokens + var() cover them.
css = css.replace(
  /\/\* dark tokens moved to styles\/tokens\.css \*\/[\s\S]*?(?=\.system-designer\s*\{)/,
  `/* dark paints via tokens */
.dark .storefront { background:var(--background); color:var(--store-ink); }
.dark .product-art { filter:brightness(.86); }
.dark .designer-banner { background:linear-gradient(110deg,#111f34,#142541); border-color:#273e60; }
.dark .mobile-menu-trigger { background:var(--primary); }
.dark .product-thumb,.dark .activity-icon { filter:brightness(.8); }

`,
)

fs.writeFileSync(globalsPath, css)

const sizes = Object.fromEntries(
  ["app/globals.css", "app/styles/tokens.css", "app/styles/product-art.css", "app/pages.css"].map((f) => {
    const kb = +(fs.statSync(f).size / 1024).toFixed(1)
    return [f, kb]
  }),
)
sizes.totalKB = Object.values(sizes).reduce((a, b) => a + b, 0)
console.log(sizes)
