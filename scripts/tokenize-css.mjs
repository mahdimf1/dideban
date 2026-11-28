import fs from "node:fs"
import path from "node:path"

const root = path.resolve("app")
const globalsPath = path.join(root, "globals.css")
const pagesPath = path.join(root, "pages.css")
const stylesDir = path.join(root, "styles")

fs.mkdirSync(stylesDir, { recursive: true })

const tokens = `/* Design tokens — light + dark. Prefer these over raw hex. */
:root {
  --background: #f6f8fc;
  --foreground: #172033;
  --card: #fff;
  --card-foreground: #172033;
  --popover: #fff;
  --popover-foreground: #172033;
  --primary: #1769ff;
  --primary-foreground: #fff;
  --secondary: #eff3f9;
  --secondary-foreground: #27334a;
  --muted: #f0f3f8;
  --muted-foreground: #8490a3;
  --accent: #eff4ff;
  --accent-foreground: #1769ff;
  --destructive: #e5484d;
  --border: #e9edf4;
  --input: #e9edf4;
  --ring: #1769ff;
  --radius: .7rem;
  --ink: #14233c;
  --ink-2: #1a263b;
  --ink-3: #344158;
  --muted-2: #5b677a;
  --muted-3: #98a2b2;
  --line: #e9edf4;
  --line-2: #edf0f5;
  --surface: #fff;
  --canvas: #f7f9fc;
  --primary-soft: #edf4ff;
  --primary-soft-2: #e9f0ff;
  --success: #22a878;
  --success-soft: #eaf8f1;
  --warning: #e79a31;
  --warning-soft: #fff6e8;
  --danger: #e58b48;
  --violet: #8062e8;
  --violet-soft: #f2efff;
  --cyan: #12a6b5;
  --cyan-soft: #e9f9fa;
  --store-ink: var(--ink);
  --store-muted: var(--muted-2);
  --store-line: var(--line);
  --store-surface: var(--surface);
  --store-canvas: var(--canvas);
  --store-blue: var(--primary);
}

.dark {
  color-scheme: dark;
  --background: #0b1220;
  --foreground: #e9eef7;
  --card: #111b2c;
  --card-foreground: #e9eef7;
  --popover: #111b2c;
  --popover-foreground: #e9eef7;
  --primary: #4a8bff;
  --primary-foreground: #fff;
  --secondary: #1a263a;
  --secondary-foreground: #e1e8f3;
  --muted: #1a263a;
  --muted-foreground: #95a3b8;
  --accent: #1a2a45;
  --accent-foreground: #82b0ff;
  --border: #26344a;
  --input: #26344a;
  --ring: #4a8bff;
  --ink: #e7edf8;
  --ink-2: #e5edf8;
  --ink-3: #d9e3f1;
  --muted-2: #9aa8bc;
  --muted-3: #a0aec2;
  --line: #27354a;
  --line-2: #26344a;
  --surface: #111b2c;
  --canvas: #0d1727;
  --primary-soft: #172c4b;
  --primary-soft-2: #142440;
  --success: #52d4a1;
  --success-soft: #14352a;
  --warning: #e2a348;
  --warning-soft: #3a2e16;
  --danger: #e58b48;
  --violet: #9471df;
  --violet-soft: #2a2240;
  --cyan: #9bdee3;
  --cyan-soft: #143238;
  --store-ink: var(--ink);
  --store-muted: var(--muted-2);
  --store-line: var(--line);
  --store-surface: var(--surface);
  --store-canvas: var(--canvas);
  --store-blue: var(--primary);
}
`

const replacements = [
  ["#1769ff", "var(--primary)"],
  ["#0e59e5", "var(--primary)"],
  ["#0f58db", "var(--primary)"],
  ["#0d58df", "var(--primary)"],
  ["#0b51ce", "var(--primary)"],
  ["#2d79ff", "var(--primary)"],
  ["#397cff", "var(--primary)"],
  ["#4a8bff", "var(--primary)"],
  ["#edf4ff", "var(--primary-soft)"],
  ["#e9f0ff", "var(--primary-soft-2)"],
  ["#eff4ff", "var(--accent)"],
  ["#f6f8fc", "var(--background)"],
  ["#f7f9fc", "var(--canvas)"],
  ["#0b1220", "var(--background)"],
  ["#111b2c", "var(--card)"],
  ["#101a2a", "var(--card)"],
  ["#172033", "var(--foreground)"],
  ["#14233c", "var(--ink)"],
  ["#1a263b", "var(--ink-2)"],
  ["#152138", "var(--ink-2)"],
  ["#344158", "var(--ink-3)"],
  ["#e9edf4", "var(--border)"],
  ["#edf0f5", "var(--line-2)"],
  ["#e8edf4", "var(--store-line)"],
  ["#27354a", "var(--border)"],
  ["#26344a", "var(--border)"],
  ["#5b677a", "var(--store-muted)"],
  ["#8490a3", "var(--muted-foreground)"],
  ["#98a2b2", "var(--muted-3)"],
  ["#9aa8bc", "var(--muted-2)"],
  ["#a0aec2", "var(--muted-3)"],
  ["#e5484d", "var(--destructive)"],
  ["#22a878", "var(--success)"],
  ["#35bd86", "var(--success)"],
  ["#36b781", "var(--success)"],
  ["#e79a31", "var(--warning)"],
  ["#fff6e8", "var(--warning-soft)"],
  ["#eaf8f1", "var(--success-soft)"],
  ["#8062e8", "var(--violet)"],
  ["#f2efff", "var(--violet-soft)"],
  ["#12a6b5", "var(--cyan)"],
  ["#e9f9fa", "var(--cyan-soft)"],
]

function applyTokens(css) {
  let out = css
  for (const [from, to] of replacements) {
    out = out.split(from).join(to)
  }
  return out
}

let globals = fs.readFileSync(globalsPath, "utf8")
let pages = fs.readFileSync(pagesPath, "utf8")

// Strip old :root / .dark token blocks from globals (keep @import and @theme)
globals = globals
  .replace(/:root\s*\{[^}]*\}/, "/* tokens moved to styles/tokens.css */")
  .replace(/\.dark\s*\{[^}]*color-scheme:dark;[^}]*\}/, "/* dark tokens moved to styles/tokens.css */")

// Remove redundant storefront token redeclare on .storefront that duplicates root
globals = globals.replace(
  /\.storefront\s*\{\s*--store-ink:[^;]+;[^}]*--store-blue:[^;]+;\s*/,
  ".storefront { ",
)

globals = applyTokens(globals)
pages = applyTokens(pages)

// Drop duplicated dark body color rules that tokens already cover
globals = globals.replace(/\.dark body\s*\{[^}]*\}/g, "")
globals = globals.replace(
  /\.dark \.storefront\s*\{\s*--store-ink:[^}]*\}/g,
  ".dark .storefront { background:var(--background); color:var(--store-ink); }",
)

const imports = `@import 'tailwindcss';
@import 'tw-animate-css';
@import 'shadcn/tailwind.css';
@import './styles/tokens.css';
`

// Preserve content after original imports
const withoutImports = globals
  .replace(/@import 'tailwindcss';\s*/g, "")
  .replace(/@import 'tw-animate-css';\s*/g, "")
  .replace(/@import 'shadcn\/tailwind\.css';\s*/g, "")

fs.writeFileSync(path.join(stylesDir, "tokens.css"), tokens)
fs.writeFileSync(globalsPath, `${imports}\n${withoutImports.trim()}\n`)
fs.writeFileSync(pagesPath, pages)

const g = fs.statSync(globalsPath).size
const t = fs.statSync(path.join(stylesDir, "tokens.css")).size
const p = fs.statSync(pagesPath).size
console.log(JSON.stringify({ globalsKB: +(g / 1024).toFixed(1), tokensKB: +(t / 1024).toFixed(1), pagesKB: +(p / 1024).toFixed(1), totalKB: +((g + t + p) / 1024).toFixed(1) }, null, 2))
