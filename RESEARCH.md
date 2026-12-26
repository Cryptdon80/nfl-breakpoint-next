# NFL Big Data Bowl 2027 research

Checked 23 December 2026. Sources are listed at the end. Proof and roadmap: submitted Kaggle Writeup and public notebook, editable until 7 January 2027, 12:59 WAT.

## Official shape of the competition

- Title: NFL Big Data Bowl 2027.
- Theme: Combine to NFL Performance.
- The task is to link player movement during Combine drills to regular season NFL performance, in a way coaches, scouts and front offices can act on.
- Organizers encourage one small aspect of movement, one position group, or one individual drill. They do not ask for a grade for every prospect in every drill.
- Their own examples include route running and coverage: change of direction, deceleration into breaks, and acceleration out of cuts for receivers and defensive backs, compared with in game separation. That is the exact lane BreakPoint sits in. The idea still has to earn its place with data. A suggested topic is not a result.
- Competition timeline: submitted entry editable until 7 January 2027, 12:59 WAT.
- Prize pool: 100,000 dollars in total. Open Track 45,000 dollars. University Track 45,000 dollars. Grand Prize 10,000 dollars for the best presentation among invited finalists at the 2027 NFL Scouting Combine. Each track pays three finalists 10,000 dollars and three runners up 5,000 dollars.
- Team size limit: five.
- One Writeup per team for judging. The Writeup must use player tracking data, link Combine movement to regular season performance, stay at or under 2,000 words, use fewer than 10 tables or figures, include readable markdown and visuals, and attach a public Kaggle Notebook.
- Data is non commercial under CC BY-NC 4.0 in the summaries checked. Winning code must be open sourced under the licence the rules specify. Read the full rules before any public release.
- Age and eligibility: Kaggle account required, generally 18 or the age of majority where the entrant lives, whichever is higher, with narrow exceptions that still cannot receive a prize. Excluded regions and sanctions rules apply. Do not guess eligibility. Check the rules page with DoN account details in hand.
- University Track is for undergraduate students. Do not enter that track unless DoN status clearly fits it. No survey or identity answer is invented in this project.

## Data described on Kaggle

The data page summary checked describes 510 rookie prospects drafted or signed from 2023 to 2025, in 9 CSV files at about 2.2 GiB in total. Files named in the summary include:

- players.csv with nfl_id as the key across tables.
- combine_results.csv with measurements, testing splits such as ten_yd_split and forty, three_cone with nulls for drill opt outs, combine_position and draft_year.
- combine_tracking.csv with 10 Hz optical tracking across 6,310 Combine drill attempts. Fields include draft_year, event_id, nfl_id, entity_type, time sampled every 0.10 seconds, and drill_type values such as FORTY_YARD_DASH, THREE_CONE_DRILL, SHORT_SHUTTLE, SKILL_DRILLS_WR, SKILL_DRILLS_DB, SKILL_DRILLS_OL, SKILL_DRILLS_DL and SKILL_DRILLS_TE.
- Regular season game tracking and performance tables for the same players, to be confirmed file by file after download.

Status: none of that data has been downloaded for this build. Kaggle identity verification is a step only DoN can complete. No accuracy, correlation or ranking in this folder comes from Kaggle data.

## Rubric

Four scored parts, each judged by people, not by a leaderboard:

- Football Score, 30 percent. Could NFL teams or the league office use this week to week? Does it account for what makes football data messy? Is the idea unique?
- Data Science Score, 30 percent. Is the work correct? Are claims backed by data? Are the models right for the data, and is the approach inventive?
- Writeup Score, 20 percent. Is it well written and easy to follow? Is the motivation clear?
- Data Visualization Score, 20 percent. Are charts and tables accessible, accurate and inventive?

Two pass or fail gates sit in front of scoring in the summaries checked: the Writeup must actually use tracking data and link Combine to game performance, and it must be complete with markdown, visuals and an attached public notebook. Missing any part risks a zero before quality is judged.

What this means for BreakPoint: football use and data science carry 60 percent together. A pretty route animation earns little on its own. The entry lives or dies on a clean metric definition, honest validation, and a decision a scout can make on Monday.

## Past winners and what they teach

- 2026 winner: Lucca Ferraz, a Rice University student, won with Ghostbusters. The project judged defender movement while the ball was in the air by comparing actual defender paths with hypothetical ghost defender paths. Lesson: a counterfactual a coach can picture, plus a new metric for work that box scores miss. BreakPoint borrows the ghost idea for the break, then has to prove it in a different setting, the Combine. Borrowing a picture is fine. Copying a method or claiming their result is not.
- 2026 finalists also included contested space visualisation for defensive outcomes after the pass, and Path Against The Pass on receiver and defender movement and catch probability. Lesson: space, paths and timing beat generic prediction.
- 2025 winner: an NYU team, Smit Bajaj and Vishakh Sandwar, won with work exposing coverage tells before the snap. Lesson: one sharp football question, answered clearly, can beat a broad model.
- Earlier years in the summaries checked covered running backs, defensive backs, special teams, pass rush, tackling and pre snap tendencies. The pattern holds: a new lens on a familiar play, visual proof, and a football decision at the end.

General winner pattern, stated plainly:

1. One question a coach or scout already asks.
2. A named metric that measures something the standard stat misses.
3. A visual that shows the metric on real plays or real traces.
4. Validation that respects football context, such as opponent, scheme and sample size.
5. A clear next action, plus proof and roadmap stated up front.

## BreakPoint concept, tightened

Question: for wide receivers and defensive backs, does the quality of braking into a cut and bursting out of it at the Combine predict separation in rookie regular season games, once 40 time, size, draft year and route context are accounted for?

Metric: Brake to Burst Index. Parts are peak deceleration into the break, reacceleration in the first half second out, speed kept from entry to exit, and a balance proxy from path curvature. Weights in the demo are a hypothesis. In the notebook they get fitted or replaced by a simpler model if the data says so.

Ghost route: a constant speed path through the same break point. The gap between actual and ghost shows what braking cost or saved. It is a teaching visual first and a metric input only if it validates.

Decision: flag prospects where stopwatch rank and break rank disagree by 15 places or more, for extra film review. The flag is a prompt to look again. It is not a draft grade.

Validation plan: leave one draft class out across 2023, 2024 and 2025. Bootstrap intervals. Baselines are 40 time alone, shuttle and 3 cone, and a combined stopwatch model. Report added value over baselines, not raw correlation alone. Split by position. Check missing drill bias, because players who skip drills may differ from players who run them.

Risks to name in the writeup: small samples by position, scheme and quarterback effects on separation, opponent quality, route mix, injuries and snap counts, and single rep noise in drills. If the metric does not beat baselines out of sample, the writeup says so and reframes as a measurement study with a film review flag that extends through film review testing.

## Sources

- Kaggle competition overview: https://www.kaggle.com/c/nfl-big-data-bowl-2027
- Kaggle rules: https://www.kaggle.com/c/nfl-big-data-bowl-2027/rules
- Kaggle data page: https://www.kaggle.com/competitions/nfl-big-data-bowl-2027/data
- Kaggle 2026 Analytics winners: https://www.kaggle.com/competitions/nfl-big-data-bowl-2026-analytics/hackathon-winners
- Rice University on the 2026 winner: https://news.rice.edu/news/2026/classroom-combine-champion-rice-student-wins-nfl-analytics-title
- SumerSports on the 2025 NYU win: https://sumersports.com/the-zone/nyu-team-clinches-2025-nfl-big-data-bowl-victory-using-sumersports-framework/
- Competition summary with rubric and gates, secondary source: https://reconscribe.com/nfl-big-data-bowl-2027/
- Competition summary with timeline, secondary source: https://witlearning.org/blog/compitition/nfl-big-data-bowl-2027

Secondary summaries helped locate rules. The Kaggle pages govern if anything conflicts.

## Competitor audit, checked 23 December 2026

Public work found in web search. Treat as a map of crowded lanes, not as a
source to copy. No competitor code or numbers are used in this project.

- A public Kaggle notebook entry for 2027 already covers wide receivers only,
  gauntlet drill kinematics, movement residual after regressing out 40 time
  and body weight, in game peak speed transfer, leave one draft class out
  validation, permutation tests and a four quadrant archetype matrix with
  hidden movers. Lesson: residual plus quadrants plus draft class folds is
  now table stakes, not a differentiator. BreakPoint must win on the break
  itself, WR and DB together, separation as the outcome, and a film review
  decision. If the outcome ends up as peak speed, this entry is a weaker
  copy of a public one. Do not let that happen.
- A public GitHub repo for 2027 already builds shared Combine and game
  features for speed, burst, braking and change of direction across 510
  prospects. Lesson: generic braking features are crowded too. The named
  metric, the ghost gap at the break, the quality gate refusals and the
  rank disagreement flag are the parts a judge can remember. Lead with those.
- Official examples name route running and coverage first, which validates
  the lane and also means many entrants will pick it. Specificity is the
  defence: one cut, one half second, one decision, honest failure mode.

Rubric recheck against the same sources: Football 30, Data Science 30,
Writeup 20, Visualization 20, deadline 6 January 2027 23:59 UTC, writeup at
or under 2,000 words, fewer than 10 figures or tables, public notebook
attached. Consistent with the earlier research. Kaggle pages govern.

## Proof audit of this build

What is real now: the trace engine in core.js and notebook/breakpoint_engine.py
computes break time, heading change, entry and slowest and exit speed, speed
kept, burst gain, peak brake and burst, and ghost gap from positions. It runs
on example generated traces and on any uploaded t, x, y CSV, refuses bad
traces with reasons, and reports smoothing sensitivity. Tests cover it.

What is still illustrative: prospect percentiles, Brake to Burst weights,
separation gain line, ranks and quadrants on six example prospects. The
residual is fitted on those six points and means nothing yet.

What does not exist yet: any official data, any fitted model, any accuracy,
any submitted writeup or notebook. Blocker is Kaggle identity verification,
which only DoN can complete. Until then every number on the page stays
labelled example or illustrative.

## Super cycle addendum, 23 December 2026

Fresh check of the 2026 winners page confirms the pattern already used here:
Ghostbusters took the Grand Prize with a counterfactual ghost defender and a
new metric for work box scores miss. Contested Space and Path Against The
Pass were fellow finalists, both built on space, paths and timing. Nobody won
with a generic prediction model and a leaderboard number.

What changed in the build because of that:

- Separation window depth page. Route family, defender reaction time and a
  mirror defender curve show the throw window the break buys. It is the
  ghost idea turned toward the receiver, with the model exposed and labelled
  example with official tracking in the next release.
- Power check. With 510 rookies split by position, route and draft year, the
  smallest detectable link grows fast. The table sizes the writeup claims to
  the sample before a judge does it for us.
- Scout card export. One copyable card per prospect with the film question,
  because Football Score is 30 percent and the decision is the product.

Competitor note: prediction track winners used transformer ensembles on
trajectory forecasting. That is a different contest shape. This entry is a
judged writeup, so a clear metric, honest validation and a Monday decision
beat model size here.
