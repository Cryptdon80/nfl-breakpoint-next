# Notebook plan

Goal: one public Kaggle Notebook that a judge can rerun top to bottom, that produces every number and figure in the Writeup, and that fails loudly if the data does not support the claim.

Status: plan only. No Kaggle data has been downloaded yet. Identity verification is DoN step. Do not paste demo numbers into the notebook as results.

## Setup cells

1. Title, question, and honest scope. One position battle, WR and DB. One metric. One decision.
2. Imports, seed, versions, file paths. List every input file with row counts after load.
3. Data dictionary check. Assert expected columns exist. Print missing rates by file and drill. Stop with a clear message if a column is absent instead of guessing a rename.

## Cleaning and cohort

4. Build the cohort. Prospects from 2023 to 2025 with combine_position WR or DB. Show how many remain at each filter. Keep a flow table for the appendix.
5. Drill inventory. Counts by drill_type, draft_year and position. Note opt outs in three_cone and shuttle. Test whether missingness relates to draft position or size. If it does, say so and adjust the claim.
6. Tracking quality gate. Frames per event, gaps, duplicate timestamps, impossible speeds. Define refuse rules before looking at outcomes. Report how many attempts are refused and why.

## Metric extraction

7. Smooth speed and direction. Compare raw, rolling median and Savitzky Golay style smoothing on a few traces. Pick one method, justify it, keep the others as a sensitivity check.
8. Find the break point. Direction change and deceleration peak must agree within a small window. Show traces where they disagree and how those attempts are handled.
9. Extract parts. Entry speed, minimum speed near the cut, exit speed, peak deceleration, reacceleration over 0.5 seconds, curvature and balance proxy. One row per attempt, then aggregate per player with median and spread across reps.
10. Repeatability. If a player has more than one usable rep, report within player variation. A metric that changes wildly rep to rep cannot grade a prospect.

## Outcome and baselines

11. Rookie game outcome. Define separation at the break and at the target from game tracking, with exact frame rules. If the files only support a coarser outcome, use that and name the limit. Do not invent a separation column.
12. Context controls. Route type where available, draft year, size, 40 time, snap count or target count as exposure. Opponent and scheme proxies only if the files support them honestly.
13. Baselines first. 40 time alone. Shuttle and 3 cone. Stopwatch model combined. Report out of sample performance before adding BreakPoint parts.

## Model and validation

14. Add Brake to Burst parts. Start with a plain linear model with standardised inputs. Try a small regularised model next. Avoid black boxes unless they clearly beat the plain model out of sample.
15. Leave one draft class out. Train on two classes, test on the held out class, rotate. Report each fold, not only the average.
16. Bootstrap intervals by player, not by play, so one busy rookie cannot fake precision.
17. Position splits. WR and DB separately, then pooled with a position term. If the sign flips by position, report that as the finding.
18. Sensitivity checks. Smoothing choice, break window, aggregation rule, minimum snaps, and excluding first round picks. A claim that survives only one setting is not a claim.

## Decision and figures

19. Rank disagreement table. Stopwatch rank against break rank, flag at 15 places or more. Show film review list size and how it changes by threshold.
20. Figures, each saved from notebook code. See figure plan in WRITEUP_DRAFT.md. Nine figures or tables at most in the Writeup, so the notebook can hold extras in an appendix.
21. Limits cell. Sample size, missing drills, scheme effects, single rep noise, and what would change the conclusion.
22. Reproducibility cell. Runtime, package versions, seed, and a check that rerunning gives the same headline numbers.

## Rules for the notebook author

- No hard coded results. Every number in markdown comes from a cell output.
- No real player is named from demo data. Names appear only after the official files are loaded and checked.
- If the metric does not beat baselines, keep the notebook and change the story to measurement quality and film flags. Do not tune until it wins.
- Keep code readable for football judges. Short functions, plain names, comments that explain football choices, not syntax.
