# Graph Report - dideban  (2026-11-28)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 264 nodes · 538 edges · 14 communities (10 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d70a0967`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13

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
10. `ProductDetail()` - 12 edges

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

## Communities (14 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.09
Nodes (37): Page(), Page(), Page(), wh, Page(), Page(), Page(), car (+29 more)

### Community 1 - "Community 1"
Cohesion: 0.11
Nodes (31): metadata, Page(), metadata, Page(), HomePage(), Page(), CartPage(), Summary() (+23 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (44): Button(), buttonVariants, cn(), dependencies, @base-ui/react@^1.5.0, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^1.16.0 (+36 more)

### Community 3 - "Community 3"
Cohesion: 0.14
Nodes (15): AdminLayout(), AdminPage(), metadata, AdminDashboard(), chartData, orders, SalesChart(), AdminShell() (+7 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 6 - "Community 6"
Cohesion: 0.16
Nodes (12): metadata, RootLayout(), vazir, viewport, metadata, Page(), CartProvider(), bitrates (+4 more)

### Community 7 - "Community 7"
Cohesion: 0.28
Nodes (6): metadata, Page(), cities, InstallPage(), services, steps

### Community 8 - "Community 8"
Cohesion: 0.32
Nodes (6): metadata, Page(), ProductsPage(), sorts, categoryList, featureFilters

### Community 9 - "Community 9"
Cohesion: 0.25
Nodes (7): services, web, build, container_name, environment, ports, restart

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 6` to `Community 1`, `Community 2`, `Community 3`, `Community 7`, `Community 8`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08979591836734693 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`, `Community 6`, `Community 7`, `Community 8`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10726950354609929 - nodes in this community are weakly interconnected._
- **Why does `fa()` connect `Community 0` to `Community 8`, `Community 1`, `Community 3`, `Community 6`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06105457909343201 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._