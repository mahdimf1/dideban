# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 51 files · ~15,199 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 300 nodes · 572 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ab9d191c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fa
- store-chrome.tsx
- package.json
- react
- compilerOptions
- components.json
- install-page.tsx
- with
- products-page.tsx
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
Nodes (37): metadata, Page(), metadata, Page(), HomePage(), Page(), metadata, Page() (+29 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (44): Button(), buttonVariants, cn(), dependencies, @base-ui/react@^1.5.0, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^1.16.0 (+36 more)

### Community 3 - "react"
Cohesion: 0.15
Nodes (15): AdminLayout(), AdminPage(), metadata, AdminDashboard(), chartData, orders, SalesChart(), AdminShell() (+7 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "install-page.tsx"
Cohesion: 0.28
Nodes (6): metadata, Page(), cities, InstallPage(), services, steps

### Community 7 - "with"
Cohesion: 0.06
Nodes (32): runs-on, steps, env, GH_TOKEN, IMAGE, jobs, build, name (+24 more)

### Community 8 - "products-page.tsx"
Cohesion: 0.32
Nodes (6): metadata, Page(), ProductsPage(), sorts, categoryList, featureFilters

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

- **Why does `next` connect `store-chrome.tsx` to `package.json`, `react`, `install-page.tsx`, `products-page.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.09276018099547512 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `fa`, `store-chrome.tsx`, `package.json`, `install-page.tsx`, `products-page.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `store-chrome.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09220779220779221 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `products-page.tsx`, `store-chrome.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06105457909343201 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.14855072463768115 - nodes in this community are weakly interconnected._