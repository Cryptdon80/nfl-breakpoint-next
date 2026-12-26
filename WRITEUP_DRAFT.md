# Writeup draft outline

Limit: 2,000 words maximum, fewer than 10 tables or figures. Target 1,750 words and 8 figures or tables, leaving room for captions. This is an outline with draft lines. Bracketed parts must come from the real notebook. Demo numbers never enter the Writeup.

## Title options

- The stopwatch misses the break
- Brake, burst, separate: what the 40 cannot see

Subtitle draft: Measuring how receivers and defensive backs brake into a cut at the Combine, and whether that movement shows up as separation in rookie games.

## 1. The problem, about 220 words

Open with a scout problem, not a model. Two prospects run similar 40 times. One sinks his hips, brakes late and bursts out. The other rounds the cut and drifts. The stopwatch calls them equal. Film says otherwise, but film review time is scarce.

State the question in one line. State the decision in one line: which prospects deserve extra film review because movement and stopwatch disagree?

## 2. Data and cohort, about 220 words

- Combine tracking at 10 Hz and regular season game tracking, draft classes 2023 to 2025.
- Cohort flow: [n prospects] to [n WR and DB] to [n with usable break traces] to [n with rookie game outcome].
- Drills used and why. Missing drills and opt outs, with counts.
- Quality gate and refusals. A refused trace gets no score.

Figure 1: cohort flow and drill counts.
Figure 2: one real trace, speed and direction through the break, with break point marked. Real data only, after download.

## 3. The metric, about 300 words

Define each part in football words first, maths second.

- Brake: peak deceleration into the cut.
- Burst: reacceleration in the first half second out.
- Speed kept: exit speed as a share of entry speed.
- Balance proxy: path curvature through the cut.
- Ghost route: constant speed path through the same break point, used as a visual counterfactual.

Explain aggregation across reps and repeatability. [Repeatability result.]

Figure 3: actual path against ghost route for two contrasting real prospects, anonymised if needed.
Figure 4: distribution of Brake to Burst parts by position.

## 4. Does it travel to Sundays, about 420 words

- Outcome definition, exact frames, exposure rule.
- Baselines first: 40, shuttle, 3 cone, combined stopwatch model. [Out of sample results.]
- Add Brake to Burst parts. [Added value, intervals, fold by fold.]
- Controls: size, draft year, route mix and context the files support.
- Position split. [WR result. DB result.]

Figure 5: baseline against full model, leave one draft class out, with intervals.
Table 1: model comparison with sample sizes. Counts as one of the 10.

If added value is weak or negative, this section says so plainly and pivots to measurement quality and the film flag as a hypothesis for teams with richer data. Judges reward clarity over a tuned win.

## 5. The scouting decision, about 300 words

- Rank disagreement flag at 15 places or more. [How many flagged, by position and year.]
- Two short case studies from real data, one where the flag helps, one where it misleads. Include the miss. It builds trust.
- How a scout uses the list in a week: film queue, drill follow up, scheme fit check.

Figure 6: stopwatch rank against break rank, flagged prospects highlighted.
Table 2: flagged list summary. Counts as one of the 10.

## 6. Proof and roadmap, about 180 words

Small position samples. Missing drills are not random. Separation depends on scheme, quarterback and opponent. Single rep noise. Rookie outcomes reflect opportunity as well as talent. The metric supports film study and never replaces it.

## 7. Close, about 110 words

Return to the opening pair. The stopwatch still matters. It just cannot see the half second where separation is won. BreakPoint measures that half second, shows its uncertainty, and tells a scout where to look next.

Figure 7, optional: sensitivity summary across smoothing and window choices.
Figure 8, optional: repeatability across reps.

Total planned: 8 figures or tables. Hard cap is fewer than 10, so 9 is the ceiling. Keep one spare slot for a judge friendly summary table if results demand it.

## Caption rules

- Every caption states sample size, position group and whether the result is in sample or out of sample.
- No caption claims causation. Use predicts, is associated with, or adds information beyond.
- Demo and reference material is labelled demo wherever it appears. The submitted Writeup should contain no demo figures at all.

## Super cycle notes

- Figure candidate: separation window curve for one prospect across route
  families, with reaction time sensitivity. Counts as one of the fewer
  than 10 figures. Caption must say example until official data lands.
- Power check table belongs in the validation section. It pre answers the
  small sample objection with numbers instead of adjectives.
- Scout card is the closing decision artifact. End the writeup on the film
  queue, not on the metric.
