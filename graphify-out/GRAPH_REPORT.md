# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 87 files · ~65,107 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .server 1)

## Summary
- 443 nodes · 847 edges · 22 communities (18 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b49291e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fa
- next
- package.json
- format.ts
- compilerOptions
- components.json
- store-chrome.tsx
- with
- dependencies
- web
- button.tsx
- next.config.mjs
- pnpm-workspace.yaml
- postcss.config.mjs
- cart-provider.tsx
- pull.sh
- tools-page.tsx
- web
- scripts
- eslint.config.mjs
- tokenize-css.mjs
- checkout-page.tsx

## God Nodes (most connected - your core abstractions)
1. `fa()` - 45 edges
2. `next` - 33 edges
3. `StoreHeader()` - 32 edges
4. `StoreFooter()` - 29 edges
5. `DataPage()` - 23 edges
6. `react` - 23 edges
7. `lucide-react` - 22 edges
8. `useCart()` - 16 edges
9. `compilerOptions` - 16 edges
10. `ProductDetail()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Page()` --calls--> `ComparePage()`  [EXTRACTED]
  app/compare/page.tsx → components/compare-page.tsx
- `ComparePage()` --calls--> `fa()`  [EXTRACTED]
  components/compare-page.tsx → lib/format.ts
- `Page()` --calls--> `ProductDetail()`  [EXTRACTED]
  app/products/[id]/page.tsx → components/product-detail.tsx
- `ProductDetail()` --calls--> `fa()`  [EXTRACTED]
  components/product-detail.tsx → lib/format.ts
- `ProductDetail()` --calls--> `toman()`  [EXTRACTED]
  components/product-detail.tsx → lib/format.ts

## Import Cycles
- None detected.

## Communities (22 total, 4 thin omitted)

### Community 0 - "fa"
Cohesion: 0.07
Nodes (44): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+36 more)

### Community 1 - "next"
Cohesion: 0.10
Nodes (22): metadata, Page(), HomePage(), Page(), useCart(), ComparePage(), useCompare(), ProductArtwork() (+14 more)

### Community 2 - "package.json"
Cohesion: 0.12
Nodes (23): devDependencies, eslint@^9.39.5, @eslint/eslintrc@^3.3.7, postcss@^8.5, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^24, @types/react@^19 (+15 more)

### Community 3 - "format.ts"
Cohesion: 0.15
Nodes (14): AdminPage(), metadata, AdminDashboard(), chartData, orders, SalesChart(), ProductFeedback(), QA (+6 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "store-chrome.tsx"
Cohesion: 0.06
Nodes (37): AdminLayout(), metadata, Page(), metadata, Page(), metadata, Page(), Page() (+29 more)

### Community 7 - "with"
Cohesion: 0.06
Nodes (33): runs-on, steps, env, GH_TOKEN, IMAGE, jobs, build, name (+25 more)

### Community 8 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, class-variance-authority@^0.7.1, lucide-react@^1.16.0, next@16.4.6, react@^19, react-dom@^19, shadcn@^4.11.0, tw-animate-css@^1.4.0 (+4 more)

### Community 9 - "web"
Cohesion: 0.22
Nodes (8): services, web, container_name, environment, image, ports, pull_policy, restart

### Community 10 - "button.tsx"
Cohesion: 0.24
Nodes (9): Button(), buttonVariants, cn(), @base-ui/react@^1.5.0, clsx@^2.1.1, tailwind-merge@^3.3.1, @base-ui/react, clsx (+1 more)

### Community 14 - "cart-provider.tsx"
Cohesion: 0.06
Nodes (29): metadata, RootLayout(), vazir, viewport, CartContext, CartContextValue, CartItem, CartProvider() (+21 more)

### Community 16 - "tools-page.tsx"
Cohesion: 0.39
Nodes (6): metadata, Page(), bitrates, Poe(), Storage(), ToolsPage()

### Community 17 - "web"
Cohesion: 0.15
Nodes (12): NEXT_PUBLIC_SITE_URL, args, context, dockerfile, services, web, build, container_name (+4 more)

### Community 18 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 19 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (3): config, eslint-config-next@^16.4.6, eslint-config-next

### Community 20 - "tokenize-css.mjs"
Cohesion: 0.07
Nodes (21): css, end, sizes, start, admin, css, designerStart, head (+13 more)

### Community 21 - "checkout-page.tsx"
Cohesion: 0.21
Nodes (12): metadata, Page(), metadata, Page(), CartPage(), Summary(), FREE_SHIPPING_FROM, CheckoutPage() (+4 more)

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `fa`, `package.json`, `format.ts`, `store-chrome.tsx`, `dependencies`, `cart-provider.tsx`, `tools-page.tsx`, `checkout-page.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.07364114552893045 - nodes in this community are weakly interconnected._
- **Why does `react` connect `store-chrome.tsx` to `fa`, `next`, `package.json`, `format.ts`, `dependencies`, `cart-provider.tsx`, `tools-page.tsx`, `checkout-page.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.10188261351052048 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `next`, `format.ts`, `store-chrome.tsx`, `tools-page.tsx`, `checkout-page.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._