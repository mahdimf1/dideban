import fs from "node:fs"

const css = fs.readFileSync("app/globals.css", "utf8")

const headEnd = css.indexOf(".admin-shell")
const storeStart = css.indexOf("/* Storefront */")
const designerStart = css.indexOf(".system-designer")
if ([headEnd, storeStart, designerStart].some((i) => i < 0)) {
  console.error("markers missing", { headEnd, storeStart, designerStart })
  process.exit(1)
}

const head = css.slice(0, headEnd).trim()
const admin = css.slice(headEnd, storeStart).trim()
const store = css.slice(storeStart, designerStart).trim()
const rest = css.slice(designerStart).trim()

fs.writeFileSync("app/styles/admin.css", `${admin}\n`)
fs.writeFileSync("app/styles/store.css", `${store}\n`)
fs.writeFileSync(
  "app/globals.css",
  `${head}

@import './styles/admin.css';
@import './styles/store.css';

${rest}
`,
)

for (const f of [
  "app/globals.css",
  "app/styles/tokens.css",
  "app/styles/product-art.css",
  "app/styles/admin.css",
  "app/styles/store.css",
  "app/pages.css",
]) {
  const kb = +(fs.statSync(f).size / 1024).toFixed(1)
  console.log(`${f}: ${kb} KB`)
}
