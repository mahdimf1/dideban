# Graph Report - dideban  (2026-12-02)

## Corpus Check
- 166 files · ~123,370 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .example 1, .server 1)

## Summary
- 1041 nodes · 2572 edges · 59 communities (53 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2a520c1b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- data.ts
- StoreHeader
- package.json
- api.ts
- compilerOptions
- components.json
- generate-catalog.mjs
- with
- dependencies
- web
- button.tsx
- next.config.mjs
- pnpm-workspace.yaml
- postcss.config.mjs
- cart-provider.tsx
- pull.sh
- fa
- web
- scripts
- eslint.config.mjs
- fetch-packshots.mjs
- me/route.ts
- admin-shell.tsx
- smoke-api.mjs
- account-page.tsx
- compare-provider.tsx
- manifest.json
- readJson
- error
- client-api.ts
- compare-page.tsx
- test-lifecycle.cjs
- test-orders.cjs
- test-modules.cjs
- test-sessions.cjs
- count-brands.mjs
- tools-page.tsx
- catalog.ts
- test-pricing-db-auth.cjs
- next
- react
- steps
- fetch-product-images.mjs
- search.ts
- checkout-page.tsx
- db.ts
- test-catalog.cjs
- backup.cjs
- ref_node_fs
- tokenize-css.mjs
- install-page.tsx
- fetch-dahua-packshots.mjs
- sms.ts
- reports/route.ts
- split-css.mjs
- lib/designer-quote.ts
- storefront.tsx
- react
- remote-deploy.sh

## God Nodes (most connected - your core abstractions)
1. `getDb()` - 68 edges
2. `json()` - 66 edges
3. `fa()` - 50 edges
4. `error()` - 50 edges
5. `next` - 49 edges
6. `StoreHeader()` - 41 edges
7. `apiSend()` - 41 edges
8. `react` - 38 edges
9. `StoreFooter()` - 37 edges
10. `useAuth()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --indirect_call--> `productToJson()`  [INFERRED]
  app/api/products/route.ts → lib/db.ts
- `submit()` --calls--> `apiSend()`  [EXTRACTED]
  components/restock-alert.tsx → lib/client-api.ts
- `submit()` --calls--> `apiSend()`  [EXTRACTED]
  components/contact-page.tsx → lib/client-api.ts
- `submit()` --calls--> `apiSend()`  [EXTRACTED]
  components/install-page.tsx → lib/client-api.ts
- `submit()` --calls--> `apiSend()`  [EXTRACTED]
  components/partner-page.tsx → lib/client-api.ts

## Import Cycles
- None detected.

## Communities (59 total, 6 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.11
Nodes (17): adminCustomers, adminInventory, adminOrders, adminReports, adminShipments, adminTickets, adminTransactions, adminWarranty (+9 more)

### Community 1 - "StoreHeader"
Cohesion: 0.14
Nodes (16): metadata, Page(), metadata, Page(), Page(), NotFound(), metadata, Page() (+8 more)

### Community 2 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, eslint@^9.39.5, @eslint/eslintrc@^3.3.7, postcss@^8.5, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^24, @types/react@^19 (+13 more)

### Community 3 - "api.ts"
Cohesion: 0.11
Nodes (33): GET(), PATCH(), runtime, PATCH(), runtime, GET(), runtime, GET() (+25 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "generate-catalog.mjs"
Cohesion: 0.10
Nodes (24): add(), analogTech, applyVerifiedDahuaIp(), brandEn, brands, colors, dahuaIpPath, dahuaIpUpdated (+16 more)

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
Nodes (35): Body, POST(), runtime, text(), toLatinDigits(), CartContext, CartContextValue, CartItem (+27 more)

### Community 16 - "fa"
Cohesion: 0.09
Nodes (66): Page(), Row, Page(), REASON, Page(), Question, Review, Page() (+58 more)

### Community 17 - "web"
Cohesion: 0.12
Nodes (15): NEXT_PUBLIC_SITE_URL, args, context, dockerfile, services, web, volumes, dideban-data (+7 more)

### Community 18 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test:server, typecheck

### Community 19 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (3): config, eslint-config-next@^16.4.6, eslint-config-next

### Community 20 - "fetch-packshots.mjs"
Cohesion: 0.43
Nodes (6): dir, get(), main(), resizeSquare(), sleep(), SOURCES

### Community 21 - "me/route.ts"
Cohesion: 0.38
Nodes (6): GET(), runtime, readSession(), userFromAuthHeader(), verifyToken(), DbUser

### Community 22 - "admin-shell.tsx"
Cohesion: 0.11
Nodes (21): AdminLayout(), Page(), PERM_LABEL, AdminGuard(), Notice(), AdminShell(), all, navGroups (+13 more)

### Community 24 - "account-page.tsx"
Cohesion: 0.25
Nodes (11): metadata, Page(), AccountPage(), submit(), MyOrders(), cancel(), apiListOrders(), apiOtpRequest() (+3 more)

### Community 25 - "compare-provider.tsx"
Cohesion: 0.12
Nodes (15): metadata, RootLayout(), vazir, viewport, CompareContext, CompareProvider(), Ctx, emit() (+7 more)

### Community 26 - "manifest.json"
Cohesion: 0.15
Nodes (12): accessory, analog, bullet, cable, camera_ip, dome, drive, dvr (+4 more)

### Community 27 - "readJson"
Cohesion: 0.11
Nodes (40): DUMMY_HASH, POST(), runtime, POST(), runtime, POST(), runtime, POST() (+32 more)

### Community 28 - "error"
Cohesion: 0.13
Nodes (41): PATCH(), runtime, Ctx, DELETE(), PATCH(), row(), runtime, GET() (+33 more)

### Community 29 - "client-api.ts"
Cohesion: 0.15
Nodes (22): AuthContext, AuthContextValue, AuthProvider(), listeners, refresh(), SERVER_STATE, setState(), State (+14 more)

### Community 30 - "compare-page.tsx"
Cohesion: 0.20
Nodes (14): metadata, Page(), ComparePage(), CompareProduct, useCompare(), ProductArtwork(), Props, ProductCard() (+6 more)

### Community 31 - "test-lifecycle.cjs"
Cohesion: 0.08
Nodes (25): admin, assert, buyer, { createUser, signToken }, db, dir, fs, { getDb, productToJson } (+17 more)

### Community 32 - "test-orders.cjs"
Cohesion: 0.07
Nodes (23): admin, all, assert, base, cam, { createUser, signToken }, db, dir (+15 more)

### Community 33 - "test-modules.cjs"
Cohesion: 0.09
Nodes (22): assert, asUser(), buyer, buyerU, call(), { createUser, signToken }, db, fs (+14 more)

### Community 34 - "test-sessions.cjs"
Cohesion: 0.08
Nodes (22): assert, { createUser, signToken }, { DatabaseSync }, db, dir, fs, { getDb }, { hashPassword } (+14 more)

### Community 35 - "count-brands.mjs"
Cohesion: 0.22
Nodes (8): brands, byRole, c, dahua, dahuaIp, ip, m, rows

### Community 36 - "tools-page.tsx"
Cohesion: 0.39
Nodes (6): metadata, Page(), bitrates, Poe(), Storage(), ToolsPage()

### Community 37 - "catalog.ts"
Cohesion: 0.20
Nodes (14): dynamic, HomePage(), dynamic, generateMetadata(), Page(), dynamic, metadata, Page() (+6 more)

### Community 38 - "test-pricing-db-auth.cjs"
Cohesion: 0.10
Nodes (19): A, assert, cols, { DatabaseSync }, db, dir, fs, { getDb } (+11 more)

### Community 39 - "next"
Cohesion: 0.13
Nodes (6): metadata, Page(), PartnerPage(), submit(), perks, next

### Community 40 - "react"
Cohesion: 0.18
Nodes (13): metadata, Page(), metadata, Page(), InvoicePage(), Order, seller, steps (+5 more)

### Community 41 - "steps"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 42 - "fetch-product-images.mjs"
Cohesion: 0.29
Nodes (4): dir, files, get(), main()

### Community 43 - "search.ts"
Cohesion: 0.53
Nodes (4): entries(), Entry, normalizeFa(), searchProducts()

### Community 44 - "checkout-page.tsx"
Cohesion: 0.24
Nodes (15): metadata, Page(), metadata, Page(), useAuth(), CartPage(), Summary(), useCart() (+7 more)

### Community 45 - "db.ts"
Cohesion: 0.17
Nodes (12): GET(), POST(), runtime, DbOrder, DbProduct, ensureColumns(), migrate(), migrateUsersTable() (+4 more)

### Community 46 - "test-catalog.cjs"
Cohesion: 0.14
Nodes (10): typescript@5.7.3, typescript, assert, fs, Module, os, path, root (+2 more)

### Community 47 - "backup.cjs"
Cohesion: 0.17
Nodes (9): check, { DatabaseSync }, db, fs, keep, old, path, stamp (+1 more)

### Community 48 - "ref_node_fs"
Cohesion: 0.20
Nodes (6): m, css, end, sizes, start, src

### Community 49 - "tokenize-css.mjs"
Cohesion: 0.20
Nodes (8): globals, globalsPath, pages, pagesPath, replacements, root, stylesDir, withoutImports

### Community 50 - "install-page.tsx"
Cohesion: 0.28
Nodes (7): metadata, Page(), cities, InstallPage(), submit(), services, steps

### Community 51 - "fetch-dahua-packshots.mjs"
Cohesion: 0.36
Nodes (6): dir, get(), main(), resizeSquare(), sleep(), SOURCES

### Community 52 - "sms.ts"
Cohesion: 0.33
Nodes (7): notifyRestock(), G, kavenegar(), sendOtpSms(), sendSms(), smsConfigured(), SmsResult

### Community 53 - "reports/route.ts"
Cohesion: 0.47
Nodes (4): Row, runtime, csvCell(), toCsv()

### Community 54 - "split-css.mjs"
Cohesion: 0.22
Nodes (8): admin, css, designerStart, head, headEnd, rest, store, storeStart

### Community 55 - "lib/designer-quote.ts"
Cohesion: 0.30
Nodes (10): buildDesignerQuote(), cheapest(), DesignerLine, pickCable(), pickCamera(), pickDrive(), pickNvr(), pickSwitch() (+2 more)

### Community 56 - "storefront.tsx"
Cohesion: 0.28
Nodes (8): StoreCategories(), countByBucket(), SystemDesigner(), StoreFeatured(), StoreHero(), matchesCategory(), StoreServices(), Storefront()

### Community 57 - "react"
Cohesion: 0.39
Nodes (5): DayNight(), ProductDetail(), RestockAlert(), submit(), react

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `data.ts`, `StoreHeader`, `package.json`, `api.ts`, `tools-page.tsx`, `catalog.ts`, `react`, `dependencies`, `checkout-page.tsx`, `fa`, `install-page.tsx`, `admin-shell.tsx`, `account-page.tsx`, `compare-provider.tsx`, `storefront.tsx`, `client-api.ts`, `compare-page.tsx`, `react`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11052631578947368 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `test-catalog.cjs` to `test-orders.cjs`, `test-modules.cjs`, `package.json`, `test-sessions.cjs`, `test-pricing-db-auth.cjs`, `test-lifecycle.cjs`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Should `StoreHeader` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `StoreHeader`, `package.json`, `tools-page.tsx`, `next`, `react`, `dependencies`, `checkout-page.tsx`, `cart-provider.tsx`, `fa`, `install-page.tsx`, `admin-shell.tsx`, `lib/designer-quote.ts`, `account-page.tsx`, `compare-provider.tsx`, `storefront.tsx`, `client-api.ts`, `compare-page.tsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12554112554112554 - nodes in this community are weakly interconnected._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11416490486257928 - nodes in this community are weakly interconnected._