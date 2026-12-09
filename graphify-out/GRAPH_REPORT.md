# Graph Report - Portfolio  (2026-12-09)

## Corpus Check
- 25 files · ~9,986 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: .woff2 3, (none) 2)

## Summary
- 62 nodes · 72 edges · 22 communities (6 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ceabcb79`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- calculator/app.js
- lab-x7k2m9/app.js
- _config.yml
- showRes
- endTest
- T
- calc.js
- calculator/README.md
- analysis.js
- hr.js
- lab-x7k2m9/README.md
- treadmill.js
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `tick()` - 8 edges
2. `showRes()` - 7 edges
3. `endTest()` - 6 edges
4. `T()` - 6 edges
5. `buildRows()` - 4 edges
6. `i18n()` - 4 edges
7. `render()` - 4 edges
8. `T()` - 4 edges
9. `i18n()` - 4 edges
10. `curHR()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `tick()` --calls--> `beep()`  [EXTRACTED]
  test/lab-x7k2m9/app.js → test/lab-x7k2m9/app.js  _Bridges community 1 → community 4_
- `tick()` --calls--> `T()`  [EXTRACTED]
  test/lab-x7k2m9/app.js → test/lab-x7k2m9/app.js  _Bridges community 1 → community 5_
- `endTest()` --calls--> `showRes()`  [EXTRACTED]
  test/lab-x7k2m9/app.js → test/lab-x7k2m9/app.js  _Bridges community 3 → community 4_
- `i18n()` --calls--> `showRes()`  [EXTRACTED]
  test/lab-x7k2m9/app.js → test/lab-x7k2m9/app.js  _Bridges community 3 → community 5_
- `endTest()` --calls--> `T()`  [EXTRACTED]
  test/lab-x7k2m9/app.js → test/lab-x7k2m9/app.js  _Bridges community 4 → community 5_

## Import Cycles
- None detected.

## Communities (22 total, 16 thin omitted)

### Community 0 - "calculator/app.js"
Cohesion: 0.44
Nodes (8): buildRows(), compute(), curveCanvas(), i18n(), n(), render(), T(), toggleHR()

### Community 1 - "lab-x7k2m9/app.js"
Cohesion: 0.36
Nodes (6): applyTargets(), at(), curHR(), demoHR(), drawLive(), tick()

### Community 2 - "_config.yml"
Cohesion: 0.25
Nodes (7): baseurl, description, exclude, markdown, plugins, title, url

### Community 3 - "showRes"
Cohesion: 0.40
Nodes (5): build(), chart(), protoText(), showRes(), zonePaces()

### Community 4 - "endTest"
Cohesion: 0.67
Nodes (3): beep(), endTest(), n()

### Community 5 - "T"
Cohesion: 1.00
Nodes (3): i18n(), T(), tmStateText()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tick()` connect `lab-x7k2m9/app.js` to `endTest`, `T`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **Why does `showRes()` connect `showRes` to `lab-x7k2m9/app.js`, `endTest`, `T`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Why does `endTest()` connect `endTest` to `lab-x7k2m9/app.js`, `showRes`, `T`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._