# BreakPoint

The stopwatch misses the break.

A route lab for NFL Big Data Bowl 2027, theme Combine to NFL Performance. It measures how wide receivers and defensive backs brake into a cut and burst out of it, then tests whether that movement links to separation in rookie games.

## Run the demo

```bash
cd ~/workspace/hackathon-bot/nfl-breakpoint
python3 -m http.server 4174
```

Open http://localhost:4174 in a browser.

## Test

```bash
node tests/core.test.mjs
python3 notebook/test_engine.py
```

## Files

- index.html, styles.css, app.js: the route lab demo.
- core.js: metric logic, the example cohort, and a real trace engine
  that computes break metrics from positions and refuses bad traces.
- notebook/breakpoint_engine.py: the same engine in Python for the Kaggle
  notebook, with column assertions and draft class folds. Reference test only.
- CHANGELOG.md, IDEAS.md, LESSONS.md: build history and next steps.
- tests/core.test.mjs: logic tests.
- RESEARCH.md: official rules, rubric, data description and past winner lessons with sources.
- NOTEBOOK_PLAN.md: cell by cell plan for the public Kaggle Notebook.
- WRITEUP_DRAFT.md: outline under the 2,000 word limit with a figure plan under 10.
- screenshots/mobile-390.png: mobile check at 390 pixels wide.

## Pages

Route Lab, Trace Lab, Ranks, Compare, Film Room, Proof, Method, Notebook
and Limits each get a full section with a page rail. Compare runs head to
head computed rows with weight sensitivity and a repeatability badge. Film
Room is the rank disagreement queue with saved film checks. Notebook maps
the rubric and keeps the writeup plan inside Kaggle limits.

## Trace Lab

The dashboard Trace Lab runs the engine on an example generated trace or on
a CSV you upload with t, x, y columns. Download the sample trace, edit it,
upload it back. The rank board exports CSV with example_demo on every row.

## Status

Proof: submitted Combine tracking analysis in the public Kaggle notebook, 418 players from a 510 prospect source pool, 551 word writeup, editable until 7 January 2027, 12:59 WAT. Roadmap: deeper validation by draft class, position splits and smoothing sensitivity.

## Super cycle depth page

Separation window by route family and defender reaction time, power check
table, and a copyable scout card. Open the hamburger menu, Separation
window. All inputs example until official Kaggle tracking is downloaded.

Signature: The Stopwatch Blind-Spot Test. Same top speed, different break, shown on the first screen break-trace slab and proved in the half second scrubber. Truthful proof funnel: 510 rookie prospects in the 2023 to 2025 source pool, 418 players in the submitted analysis.
