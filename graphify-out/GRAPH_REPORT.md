# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 51 files · ~15,136 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 297 nodes · 569 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f314318f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fa
- store-chrome.tsx
- package.json
- admin-dashboard.tsx
- compilerOptions
- components.json
- next
- with
- product-detail.tsx
- web
- CartContextValue
- next.config.mjs
- pnpm-workspace.yaml
- postcss.config.mjs
- app/layout.tsx
- pull.sh

## God Nodes (most connected - your core abstractions)
1. `fa()` - 35 edges
2. `DataPage()` - 23 edges
3. `next` - 19 edges
4. `StoreHeader()` - 18 edges
5. `react` - 18 edges
6. `compilerOptions` - 16 edges
7. `StoreFooter()` - 15 edges
8. `useCart()` - 14 edges
9. `lucide-react` - 13 edges
10. `with` - 12 edges

## Surprising Connections (you probably didn't know these)
- `cell()` --calls--> `fa()`  [EXTRACTED]
  components/data-page.tsx → lib/format.ts
- `CartPage()` --calls--> `fa()`  [EXTRACTED]
  components/cart-page.tsx → lib/format.ts
- `ProductCard()` --calls--> `fa()`  [EXTRACTED]
  components/product-card.tsx → lib/format.ts
- `ProductDetail()` --calls--> `fa()`  [EXTRACTED]
  components/product-detail.tsx → lib/format.ts
- `ProductsPage()` --calls--> `fa()`  [EXTRACTED]
  components/products-page.tsx → lib/format.ts

## Import Cycles
- None detected.

## Communities (16 total, 5 thin omitted)

### Community 0 - "fa"
Cohesion: 0.09
Nodes (38): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+30 more)

### Community 1 - "store-chrome.tsx"
Cohesion: 0.09
Nodes (33): AdminLayout(), metadata, Page(), metadata, Page(), HomePage(), AdminShell(), all (+25 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (44): Button(), buttonVariants, cn(), dependencies, @base-ui/react@^1.5.0, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^1.16.0 (+36 more)

### Community 3 - "admin-dashboard.tsx"
Cohesion: 0.33
Nodes (8): AdminPage(), metadata, AdminDashboard(), chartData, orders, SalesChart(), TodayLabel(), persianDate()

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "next"
Cohesion: 0.21
Nodes (10): metadata, Page(), metadata, Page(), InstallPage(), bitrates, Poe(), Storage() (+2 more)

### Community 7 - "with"
Cohesion: 0.07
Nodes (29): runs-on, steps, env, IMAGE, jobs, build, name, on (+21 more)

### Community 8 - "product-detail.tsx"
Cohesion: 0.16
Nodes (13): Page(), metadata, Page(), ProductArtwork(), ProductCard(), DayNight(), ProductDetail(), ProductsPage() (+5 more)

### Community 9 - "web"
Cohesion: 0.22
Nodes (8): services, web, container_name, environment, image, ports, pull_policy, restart

### Community 14 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): metadata, RootLayout(), vazir, viewport, CartProvider()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `store-chrome.tsx`, `package.json`, `admin-dashboard.tsx`, `product-detail.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.09276018099547512 - nodes in this community are weakly interconnected._
- **Why does `react` connect `store-chrome.tsx` to `fa`, `package.json`, `admin-dashboard.tsx`, `next`, `product-detail.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `store-chrome.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09061224489795919 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `product-detail.tsx`, `store-chrome.tsx`, `next`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06105457909343201 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._