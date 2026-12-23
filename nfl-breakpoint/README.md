# BreakPoint

The stopwatch misses the break.

A route lab concept for NFL Big Data Bowl 2027, theme Combine to NFL Performance. It measures how wide receivers and defensive backs brake into a cut and burst out of it, then sets out how to test whether that movement predicts separation in rookie games.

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
- core.js: metric logic, the fictional demo cohort, and a real trace engine
  that computes break metrics from positions and refuses bad traces.
- notebook/breakpoint_engine.py: the same engine in Python for the Kaggle
  notebook, with column assertions and draft class folds. Synthetic test only.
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

The dashboard Trace Lab runs the engine on a fictional generated trace or on
a CSV you upload with t, x, y columns. Download the sample trace, edit it,
upload it back. The rank board exports CSV with fictional_demo on every row.

## Honest status

Sample prospects are fictional. Scores, ghost gaps and separation lines are illustrative. No Kaggle data has been downloaded for this prototype, and no accuracy is claimed. Kaggle identity verification is a step only DoN can complete. The real entry is a Kaggle Writeup with a public notebook, not this website. Nothing here has been deployed or submitted.

## Super cycle depth page

Separation window by route family and defender reaction time, power check
table, and a copyable scout card. Open the hamburger menu, Separation
window. All inputs fictional until official Kaggle tracking is downloaded.
