# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 68 files · ~18,374 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 362 nodes · 732 edges · 19 communities (13 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a32e4ecf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fa
- store-chrome.tsx
- package.json
- react
- compilerOptions
- components.json
- StoreHeader
- with
- products-page.tsx
- web
- CartContextValue
- next.config.mjs
- pnpm-workspace.yaml
- postcss.config.mjs
- app/layout.tsx
- pull.sh
- checkout-page.tsx
- tools-page.tsx
- Ctx

## God Nodes (most connected - your core abstractions)
1. `fa()` - 45 edges
2. `StoreHeader()` - 32 edges
3. `next` - 30 edges
4. `StoreFooter()` - 29 edges
5. `DataPage()` - 23 edges
6. `react` - 23 edges
7. `lucide-react` - 18 edges
8. `useCart()` - 16 edges
9. `compilerOptions` - 16 edges
10. `with` - 13 edges

## Surprising Connections (you probably didn't know these)
- `AdminPage()` --calls--> `AdminDashboard()`  [EXTRACTED]
  app/admin/page.tsx → components/admin-dashboard.tsx
- `Page()` --calls--> `CartPage()`  [EXTRACTED]
  app/cart/page.tsx → components/cart-page.tsx
- `Page()` --calls--> `CheckoutPage()`  [EXTRACTED]
  app/checkout/page.tsx → components/checkout-page.tsx
- `Page()` --calls--> `ComparePage()`  [EXTRACTED]
  app/compare/page.tsx → components/compare-page.tsx
- `Page()` --calls--> `ContactPage()`  [EXTRACTED]
  app/contact/page.tsx → components/contact-page.tsx

## Import Cycles
- None detected.

## Communities (19 total, 6 thin omitted)

### Community 0 - "fa"
Cohesion: 0.09
Nodes (38): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+30 more)

### Community 1 - "store-chrome.tsx"
Cohesion: 0.09
Nodes (29): metadata, Page(), HomePage(), Page(), CartContext, CartItem, COUPONS, useCart() (+21 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (44): Button(), buttonVariants, cn(), dependencies, @base-ui/react@^1.5.0, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^1.16.0 (+36 more)

### Community 3 - "react"
Cohesion: 0.10
Nodes (19): AdminLayout(), AdminPage(), metadata, metadata, Page(), AdminDashboard(), chartData, orders (+11 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "StoreHeader"
Cohesion: 0.09
Nodes (21): metadata, Page(), metadata, Page(), metadata, Page(), Page(), NotFound() (+13 more)

### Community 7 - "with"
Cohesion: 0.06
Nodes (33): runs-on, steps, env, GH_TOKEN, IMAGE, jobs, build, name (+25 more)

### Community 8 - "products-page.tsx"
Cohesion: 0.32
Nodes (6): metadata, Page(), ProductsPage(), sorts, categoryList, featureFilters

### Community 9 - "web"
Cohesion: 0.22
Nodes (8): services, web, container_name, environment, image, ports, pull_policy, restart

### Community 14 - "app/layout.tsx"
Cohesion: 0.28
Nodes (6): metadata, RootLayout(), vazir, viewport, CartProvider(), CompareProvider()

### Community 16 - "checkout-page.tsx"
Cohesion: 0.21
Nodes (12): metadata, Page(), metadata, Page(), CartPage(), Summary(), FREE_SHIPPING_FROM, CheckoutPage() (+4 more)

### Community 17 - "tools-page.tsx"
Cohesion: 0.39
Nodes (6): metadata, Page(), bitrates, Poe(), Storage(), ToolsPage()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `react` to `store-chrome.tsx`, `package.json`, `StoreHeader`, `products-page.tsx`, `app/layout.tsx`, `checkout-page.tsx`, `tools-page.tsx`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.09276018099547512 - nodes in this community are weakly interconnected._
- **Why does `react` connect `store-chrome.tsx` to `fa`, `package.json`, `react`, `StoreHeader`, `products-page.tsx`, `checkout-page.tsx`, `tools-page.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `store-chrome.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09013605442176871 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `store-chrome.tsx`, `react`, `StoreHeader`, `products-page.tsx`, `checkout-page.tsx`, `tools-page.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06105457909343201 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._