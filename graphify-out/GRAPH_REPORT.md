# Graph Report - dideban  (2026-11-28)

## Corpus Check
- 104 files · ~74,223 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .server 1)

## Summary
- 565 nodes · 1154 edges · 33 communities (28 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `20fe7bee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fa
- StoreHeader
- package.json
- format.ts
- compilerOptions
- components.json
- [slug]/page.tsx
- with
- dependencies
- web
- button.tsx
- next.config.mjs
- pnpm-workspace.yaml
- postcss.config.mjs
- cart-provider.tsx
- pull.sh
- auth-provider.tsx
- web
- scripts
- eslint.config.mjs
- tokenize-css.mjs
- auth.ts
- admin-shell.tsx
- smoke-api.mjs
- storefront.tsx
- tools-page.tsx
- react
- next
- StoreFooter
- install-page.tsx
- track-page.tsx
- partner-page.tsx
- compare-page.tsx

## God Nodes (most connected - your core abstractions)
1. `fa()` - 47 edges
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
- `HomePage()` --calls--> `listProducts()`  [EXTRACTED]
  app/page.tsx → lib/catalog.ts
- `Page()` --calls--> `ProductsPage()`  [EXTRACTED]
  app/products/page.tsx → components/products-page.tsx
- `ProductsPage()` --calls--> `fa()`  [EXTRACTED]
  components/products-page.tsx → lib/format.ts
- `StoreCategories()` --calls--> `fa()`  [EXTRACTED]
  components/storefront/categories.tsx → lib/format.ts
- `SystemDesigner()` --calls--> `toman()`  [EXTRACTED]
  components/storefront/designer.tsx → lib/format.ts

## Import Cycles
- None detected.

## Communities (33 total, 5 thin omitted)

### Community 0 - "fa"
Cohesion: 0.08
Nodes (42): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+34 more)

### Community 1 - "StoreHeader"
Cohesion: 0.23
Nodes (15): metadata, Page(), metadata, Page(), useAuth(), CartPage(), Summary(), FREE_SHIPPING_FROM (+7 more)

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

### Community 6 - "[slug]/page.tsx"
Cohesion: 0.19
Nodes (6): metadata, Page(), Page(), Article, articles, products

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
Cohesion: 0.06
Nodes (29): metadata, RootLayout(), vazir, viewport, CartContext, CartContextValue, CartItem, CartProvider() (+21 more)

### Community 16 - "auth-provider.tsx"
Cohesion: 0.18
Nodes (16): AuthContext, AuthContextValue, AuthProvider(), getServerSnapshot(), getSnapshot(), subscribe(), submit(), apiCreateOrder() (+8 more)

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
Cohesion: 0.05
Nodes (39): add(), analogTech, badges, brands, colors, ipForms, ipLens, ipMp (+31 more)

### Community 21 - "auth.ts"
Cohesion: 0.09
Nodes (44): POST(), runtime, POST(), runtime, GET(), ItemRow, runtime, GET() (+36 more)

### Community 22 - "admin-shell.tsx"
Cohesion: 0.31
Nodes (8): AdminLayout(), AdminShell(), all, navGroups, getServerSnapshot(), getSnapshot(), subscribe(), ThemeToggle()

### Community 24 - "storefront.tsx"
Cohesion: 0.14
Nodes (21): dynamic, HomePage(), StoreCategories(), countByBucket(), SystemDesigner(), StoreFeatured(), StoreHero(), matchesCategory() (+13 more)

### Community 25 - "tools-page.tsx"
Cohesion: 0.39
Nodes (6): metadata, Page(), bitrates, Poe(), Storage(), ToolsPage()

### Community 26 - "react"
Cohesion: 0.17
Nodes (14): ProductArtwork(), ProductCard(), DayNight(), ProductDetail(), ProductFeedback(), QA, Review, seedQA (+6 more)

### Community 27 - "next"
Cohesion: 0.24
Nodes (4): metadata, Page(), AccountPage(), next

### Community 28 - "StoreFooter"
Cohesion: 0.29
Nodes (6): metadata, Page(), NotFound(), ContactPage(), links, StoreFooter()

### Community 29 - "install-page.tsx"
Cohesion: 0.28
Nodes (6): metadata, Page(), cities, InstallPage(), services, steps

### Community 30 - "track-page.tsx"
Cohesion: 0.32
Nodes (5): metadata, Page(), demo, steps, TrackPage()

### Community 31 - "partner-page.tsx"
Cohesion: 0.38
Nodes (4): metadata, Page(), PartnerPage(), perks

### Community 32 - "compare-page.tsx"
Cohesion: 0.53
Nodes (4): metadata, Page(), ComparePage(), useCompare()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `compare-page.tsx`, `StoreHeader`, `fa`, `format.ts`, `package.json`, `[slug]/page.tsx`, `dependencies`, `cart-provider.tsx`, `auth.ts`, `admin-shell.tsx`, `storefront.tsx`, `tools-page.tsx`, `react`, `StoreFooter`, `install-page.tsx`, `track-page.tsx`, `partner-page.tsx`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Should `fa` be split into smaller, more focused modules?**
  _Cohesion score 0.08208020050125313 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `fa`, `StoreHeader`, `package.json`, `format.ts`, `dependencies`, `cart-provider.tsx`, `auth-provider.tsx`, `admin-shell.tsx`, `storefront.tsx`, `tools-page.tsx`, `next`, `StoreFooter`, `install-page.tsx`, `track-page.tsx`, `partner-page.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `fa` to `compare-page.tsx`, `StoreHeader`, `[slug]/page.tsx`, `storefront.tsx`, `tools-page.tsx`, `react`, `StoreFooter`, `track-page.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Should `components.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._