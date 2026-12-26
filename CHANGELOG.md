# Changelog

## 26 December 2026, original header restored

- Segmented header restored exactly: logo cell, spacer, white + Menu cell,
  Example demo status dot cell, lime Open scout room arrow CTA rightmost.
- Overlay segbar restored: brand, spacer, X Close, Example demo, Open scout
  room. Mobile keeps logo, + Menu and Scout room visible with no overlap.

## 23 December 2026, Bold overlay navigation

- Hamburger removed completely. Segmented top bar: BreakPoint cell, Menu
  word cell, example demo cell, lime Open scout room CTA block.
- Menu opens a full screen dark overlay: segmented bar with Close cell,
  Navigation label, big muted section words brightening on hover, honest
  footer columns for status, entry and start links. Escape, Close and link
  click shut it. Focus moves to Close and returns to Menu.
- Layer: bold-nav.css and bold-nav.js. Tests 119 assertions pass.

## 23 December 2026, universal build pass

- Real trace engine in core.js: parseTraceCSV, traceQuality, analyzeTrace,
  sensitivity, generateTrace, residualVsForty, rankBoardCSV. Break found from
  heading change. Speed kept is slowest point over entry speed. Ghost gap is
  measured 0.5 seconds after the break against a constant speed ghost.
- Trace Lab section in the dashboard: smoothing window choice, compare
  prospect, upload your own t, x, y CSV, download a example sample trace,
  reset to demo, refusal messages from the quality gate, sensitivity table
  across 1, 3 and 5 frame smoothing.
- Speed curve on the score card now comes from the trace engine. The old
  drawn formula is gone.
- Rank board gained residual against 40 time and quadrant columns, a scatter
  plot with a hidden mover zone, a residual list, CSV export labelled
  example_demo on every row, and a copyable scout note with the example
  label inside it.
- notebook/breakpoint_engine.py: same metric definitions in pure Python,
  column assertions that stop instead of guessing, attempt grouping for
  combine_tracking style files, leave one draft class out folds. Reference
  test in notebook/test_engine.py. No official data has touched it.
- RESEARCH.md gained a competitor audit and a proof audit.
- Tests grew from 57 to 91 assertions. Menu keeps lines when closed, X when
  open, words with small arrows. No em dash anywhere.
- Status unchanged: example prospects, official tracking shape included.

## Earlier, 23 December 2026

- Mercury style scout dashboard, example cohort of six, rank disagreement
  flag at 15 places, proof plan, method and limits sections, 57 assertions.

## 23 December 2026, super build page depth

- DoN said the page was too small. It now has its own full sections with a
  page rail: Route Lab, Trace Lab, Ranks, Compare, Film Room, Proof,
  Method, Notebook, Limits.
- Compare page: head to head computed rows, leader per row, weight
  sensitivity nudges, repeatability badge across cut sharpness settings.
- Film Room: rank disagreement queue sorted by gap, four film checks per
  prospect, ticks saved on device, export with example label.
- Notebook page: rubric map with weights, bootstrap interval on example
  residuals, six step notebook plan inside 2,000 words and fewer than 10
  figures.
- Core gained compareProspects, filmQueue, bootstrapResidual,
  weightSensitivity, repeatability, batchAnalyze, rubricPlan, notebookPlan,
  notebookBudget. Tests grew from 91 to 111 assertions.
- Motion: animated modern SVG icons in the page rail and icon tiles,
  pulsing VS badge, spinning film card rings, 3D tilt on new cards,
  scroll progress bar. Reduced motion respected.
- Status unchanged: example prospects, official tracking shape included.
## Super cycle, 23 December 2026

- Separation window depth page: five route families, defender reaction
  slider, mirror defender curve, open window seconds, copyable scout card.
- Power check table sizing detectable links to sample size.
- Depth cards join the sleek 3D tilt layer. Hamburger menu gains the depth
  page, words with arrows, lines closed and X open as before.
- Tests up to 119 assertions. Example cohort included.

## Super build 2026-12-24

Separation window calculator and trace sanity checker added under Route Tools. Bold overlay kept with no hamburger. Menu links and Escape close the overlay and reset aria. Three floating 3D SVG icon tiles added to the first mobile screen, reduced motion respected. Assets cache bust with ?v=super1224. Ready.
