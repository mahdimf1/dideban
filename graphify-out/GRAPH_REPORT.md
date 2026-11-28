# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 101 files · ~23,958 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .server 1)

## Summary
- 530 nodes · 1079 edges · 25 communities (20 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a7fcbc88`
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
- cart-provider.tsx
- web
- scripts
- eslint.config.mjs
- tokenize-css.mjs
- auth.ts
- admin-shell.tsx
- smoke-api.mjs
- catalog.ts

## God Nodes (most connected - your core abstractions)
1. `fa()` - 45 edges
2. `next` - 36 edges
3. `StoreHeader()` - 35 edges
4. `StoreFooter()` - 31 edges
5. `react` - 26 edges
6. `DataPage()` - 23 edges
7. `lucide-react` - 22 edges
8. `useCart()` - 16 edges
9. `compilerOptions` - 16 edges
10. `getDb()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --indirect_call--> `productToJson()`  [INFERRED]
  app/api/products/route.ts → lib/db.ts
- `Page()` --calls--> `AccountPage()`  [EXTRACTED]
  app/account/page.tsx → components/account-page.tsx
- `RootLayout()` --calls--> `CartProvider()`  [EXTRACTED]
  app/layout.tsx → components/cart-provider.tsx
- `HomePage()` --calls--> `Storefront()`  [EXTRACTED]
  app/page.tsx → components/storefront.tsx
- `generateMetadata()` --calls--> `getProduct()`  [EXTRACTED]
  app/products/[id]/page.tsx → lib/catalog.ts

## Import Cycles
- None detected.

## Communities (25 total, 5 thin omitted)

### Community 0 - "fa"
Cohesion: 0.07
Nodes (45): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+37 more)

### Community 1 - "next"
Cohesion: 0.09
Nodes (33): metadata, Page(), metadata, Page(), metadata, Page(), CartPage(), Summary() (+25 more)

### Community 2 - "package.json"
Cohesion: 0.12
Nodes (23): devDependencies, eslint@^9.39.5, @eslint/eslintrc@^3.3.7, postcss@^8.5, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^24, @types/react@^19 (+15 more)

### Community 3 - "format.ts"
Cohesion: 0.33
Nodes (8): AdminPage(), metadata, AdminDashboard(), chartData, orders, SalesChart(), TodayLabel(), persianDate()

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "store-chrome.tsx"
Cohesion: 0.06
Nodes (40): metadata, Page(), metadata, Page(), metadata, Page(), metadata, Page() (+32 more)

### Community 7 - "with"
Cohesion: 0.06
Nodes (33): runs-on, steps, env, GH_TOKEN, IMAGE, jobs, build, name (+25 more)

### Community 8 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, class-variance-authority@^0.7.1, lucide-react@^1.16.0, next@16.4.6, react@^19, react-dom@^19, shadcn@^4.11.0, tw-animate-css@^1.4.0 (+4 more)

### Community 9 - "web"
Cohesion: 0.17
Nodes (11): services, web, volumes, dideban-data, container_name, environment, image, ports (+3 more)

### Community 10 - "button.tsx"
Cohesion: 0.24
Nodes (9): Button(), buttonVariants, cn(), @base-ui/react@^1.5.0, clsx@^2.1.1, tailwind-merge@^3.3.1, @base-ui/react, clsx (+1 more)

### Community 14 - "cart-provider.tsx"
Cohesion: 0.08
Nodes (31): metadata, RootLayout(), vazir, viewport, AuthContext, AuthContextValue, AuthProvider(), getServerSnapshot() (+23 more)

### Community 16 - "cart-provider.tsx"
Cohesion: 0.13
Nodes (14): CartContext, CartContextValue, CartItem, CartProvider(), COUPONS, emit(), EMPTY, getServerSnapshot() (+6 more)

### Community 17 - "web"
Cohesion: 0.12
Nodes (15): NEXT_PUBLIC_SITE_URL, args, context, dockerfile, services, web, volumes, dideban-data (+7 more)

### Community 18 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 19 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (3): config, eslint-config-next@^16.4.6, eslint-config-next

### Community 20 - "tokenize-css.mjs"
Cohesion: 0.07
Nodes (21): css, end, sizes, start, admin, css, designerStart, head (+13 more)

### Community 21 - "auth.ts"
Cohesion: 0.13
Nodes (33): POST(), runtime, POST(), runtime, GET(), ItemRow, runtime, GET() (+25 more)

### Community 22 - "admin-shell.tsx"
Cohesion: 0.31
Nodes (8): AdminLayout(), AdminShell(), all, navGroups, getServerSnapshot(), getSnapshot(), subscribe(), ThemeToggle()

### Community 24 - "catalog.ts"
Cohesion: 0.19
Nodes (13): dynamic, HomePage(), dynamic, generateMetadata(), Page(), dynamic, metadata, Page() (+5 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `format.ts`, `store-chrome.tsx`, `dependencies`, `cart-provider.tsx`, `auth.ts`, `admin-shell.tsx`, `catalog.ts`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.07377049180327869 - nodes in this community are weakly interconnected._
- **Why does `react` connect `store-chrome.tsx` to `fa`, `next`, `package.json`, `format.ts`, `dependencies`, `cart-provider.tsx`, `cart-provider.tsx`, `admin-shell.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `next`, `store-chrome.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._