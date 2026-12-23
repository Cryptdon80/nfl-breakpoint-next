import assert from "node:assert";
import {
  clamp, brakeBurst, separationGain, ghostGap, verdict, prospects,
  speedRetention, qualityGate, rankDisagreement, flagForFilm,
  percentileRank, scoreProspect,
} from "../core.js";

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const eq = (a, b, msg) => { assert.equal(a, b, msg); n++; };

// clamp
eq(clamp(5, 0, 10), 5); eq(clamp(-3, 0, 10), 0); eq(clamp(99, 0, 10), 10);

// speed retention
eq(Math.round(speedRetention(10, 8)), 80);
eq(speedRetention(0, 8), null);
eq(speedRetention(Number.NaN, 8), null);
ok(speedRetention(9, 12) <= 100, "retention capped");

// brake burst
ok(brakeBurst({ entrySpeed: 9, exitSpeed: 8, decel: 90, accel: 90, balance: 90 }) > 85);
ok(brakeBurst({ entrySpeed: 9, exitSpeed: 5, decel: 30, accel: 30, balance: 30 }) < 45);
eq(brakeBurst({ entrySpeed: 0, exitSpeed: 8, decel: 90, accel: 90, balance: 90 }), null);
eq(brakeBurst({ entrySpeed: 9, exitSpeed: 8, decel: Number.NaN, accel: 90, balance: 90 }), null);
ok(brakeBurst({ entrySpeed: 9, exitSpeed: 8, decel: 200, accel: 200, balance: 200 }) <= 100);

// separation and ghost, illustrative direction only
ok(separationGain(90) > separationGain(50));
ok(separationGain(0) > 0);
eq(separationGain(Number.NaN), null);
ok(ghostGap(90, 90) > ghostGap(50, 30));
eq(ghostGap(Number.NaN), null);

// verdict bands
assert.match(verdict(90), /stopwatch/); n++;
assert.match(verdict(70), /Scheme/); n++;
assert.match(verdict(40), /question at the cut/i); n++;
assert.match(verdict(null), /No score/); n++;

// quality gate refuses bad traces
eq(qualityGate({ frames: 100, missingFrames: 2, jitter: 0.1 }).ok, true);
eq(qualityGate({ frames: 10, missingFrames: 0, jitter: 0.1 }).ok, false);
eq(qualityGate({ frames: 100, missingFrames: 30, jitter: 0.1 }).ok, false);
eq(qualityGate({ frames: 100, missingFrames: 0, jitter: 0.9 }).ok, false);

// rank disagreement and film flag
eq(rankDisagreement(4, 21), 17);
eq(rankDisagreement(10, 10), 0);
eq(rankDisagreement(null, 5), null);
eq(flagForFilm(4, 21), true);
eq(flagForFilm(14, 12), false);
eq(flagForFilm(1, 16), true);
eq(flagForFilm(1, 15), false);

// percentile rank
eq(percentileRank(50, [10, 20, 30, 40, 50]), 90);
eq(percentileRank(10, []), null);
ok(percentileRank(99, [1, 2, 3]) > percentileRank(1, [1, 2, 3]));

// demo cohort integrity
eq(prospects.length, 6);
ok(prospects.every((p) => p.name.startsWith("Prospect")), "fictional labels kept");
ok(new Set(prospects.map((p) => p.id)).size === 6, "unique ids");
for (const p of prospects) {
  const s = scoreProspect(p);
  ok(s.score >= 0 && s.score <= 100, `score in range for ${p.id}`);
  ok(s.retention > 0 && s.retention <= 100, `retention in range for ${p.id}`);
  ok(typeof s.flagged === "boolean", `flag boolean for ${p.id}`);
}
ok(scoreProspect(prospects[0], 100).score >= scoreProspect(prospects[0], 20).score,
  "sharper cut does not lower demo score");

console.log(`NFL BreakPoint tests pass: ${n} assertions`);

// --- trace engine (appended build pass) ---
import { generateTrace, analyzeTrace, sensitivity, parseTraceCSV, traceToCSV,
  traceQuality, residualVsForty, rankBoardCSV } from "../core.js";

const traceA = generateTrace(prospects[0], 72);
eq(traceA.length, 41);
const aA = analyzeTrace(traceA);
eq(aA.ok, true);
ok(aA.turnDegrees > 50, "cut heading change found");
ok(aA.entrySpeed > aA.minSpeed, "braking dip exists");
ok(aA.exitSpeed > aA.minSpeed, "burst recovery exists");
ok(aA.retention >= 70 && aA.retention <= 95, "retention plausible");
ok(aA.peakDecel < 0 && aA.peakAccel > 0, "brake and burst signs");
ok(aA.ghostGap > 0, "ghost ahead after braking");
ok(aA.pathEfficiency < 1 && aA.pathEfficiency > 0.5, "path efficiency bounded");
// sharper slider, sharper turn
ok(analyzeTrace(generateTrace(prospects[0], 100)).turnDegrees >
   analyzeTrace(generateTrace(prospects[0], 25)).turnDegrees, "sharpness drives turn");
// every fictional prospect analyzes clean
for (const p of prospects) eq(analyzeTrace(generateTrace(p)).ok, true);
// sensitivity returns three windows with stable break time
const sens = sensitivity(traceA);
eq(sens.length, 3);
ok(Math.max(...sens.map((s) => s.breakTime)) - Math.min(...sens.map((s) => s.breakTime)) <= 0.2,
  "break time stable across smoothing");
// quality gate refuses junk
eq(analyzeTrace(traceA.slice(0, 10)).ok, false);
const dup = traceA.map((f) => ({ ...f })); dup[5].t = dup[4].t;
eq(traceQuality(dup).ok, false);
const teleport = traceA.map((f) => ({ ...f })); teleport[20].x += 30;
eq(traceQuality(teleport).ok, false);
const gappy = traceA.filter((_, i) => i % 3 !== 1 || i < 6);
ok(traceQuality(gappy).gaps >= 0, "gap counter runs");
// CSV round trip and refusal paths
const parsed = parseTraceCSV(traceToCSV(traceA));
eq(parsed.error, null); eq(parsed.frames.length, 41);
eq(analyzeTrace(parsed.frames).ok, true);
ok(parseTraceCSV("a,b\n1,2\n").error.includes("x and y"));
ok(parseTraceCSV("").error.length > 0);
const noTime = parseTraceCSV("x,y\n" + traceA.map((f) => `${f.x},${f.y}`).join("\n"));
eq(noTime.frames.length, 41);
// residual and quadrant on demo cohort
const rows = residualVsForty(prospects.map((p) => ({ ...p, score: scoreProspect(p).score })));
eq(rows.length, 6);
ok(rows.every((r) => Number.isFinite(r.residual) && r.quadrant.length > 3));
ok(rows.some((r) => r.quadrant === "Hidden mover"), "hidden mover exists in demo");
eq(residualVsForty([{ forty: 4.4, score: 80 }]).length, 0);
// export carries fictional label on every row
const csv = rankBoardCSV(rows.map((r) => ({ ...r, flagged: flagForFilm(r.stopwatchRank, r.breakRank) })));
eq(csv.trim().split("\n").length, 7);
ok(csv.split("\n").slice(1, 7).every((l) => l.endsWith("fictional_demo")), "export labelled");

console.log(`NFL BreakPoint extended tests pass: ${n} assertions total`);

// --- super build depth ---
import { compareProspects, filmQueue, bootstrapResidual, weightSensitivity,
  repeatability, batchAnalyze, rubricPlan, notebookPlan, notebookBudget } from "../core.js";
const cmp = compareProspects(prospects[0], prospects[3]);
eq(cmp.rows.length, 9);
ok(cmp.rows.every((r) => r.leader.length > 2), "compare leaders named");
ok(cmp.verdict.includes("Fictional"), "compare verdict labelled");
eq(compareProspects(null, prospects[0]), null);
const queue = filmQueue(rows);
ok(queue.length >= 3, "film queue populated");
ok(queue[0].gap >= queue[queue.length - 1].gap, "film queue sorted by gap");
ok(queue.every((r) => r.checks.length === 4 && r.question.length > 10), "film checks present");
const boot = bootstrapResidual(rows);
eq(boot.iters, 400); ok(boot.lo <= boot.hi, "bootstrap interval ordered");
eq(bootstrapResidual(rows).lo, boot.lo, "bootstrap deterministic");
eq(bootstrapResidual([{ residual: 1 }]), null);
const ws = weightSensitivity(prospects[0]);
eq(ws.length, 5); ok(ws.some((w) => w.delta !== 0), "weights move score");
const rep = repeatability(prospects[0]);
eq(rep.runs, 5); ok(rep.mean > 50 && rep.badge.length > 5, "repeatability badge");
const batch = batchAnalyze([{ name: "ok", frames: traceA }, { name: "bad", frames: traceA.slice(0, 5) }]);
eq(batch[0].ok, true); eq(batch[1].ok, false);
eq(rubricPlan.reduce((a, r) => a + r.weight, 0), 100);
const nb = notebookBudget();
ok(nb.words <= 2000 && nb.figures < 10, "notebook inside Kaggle limits");
eq(notebookPlan.length, 6);
const core2 = await import("../core.js");
const win = core2.separationWindow(prospects[0], "out", 220);
eq(win.pts.length, 11); ok(win.peakSep > 1 && win.windowSec > 0, "window opens");
ok(core2.separationWindow(prospects[0], "out", 350).peakSep > win.peakSep, "slower reaction, wider window");
ok(core2.separationWindow(prospects[0], "comeback", 220).speedKept < core2.separationWindow(prospects[0], "slant", 220).speedKept, "sharper break sheds more speed");
ok(win.pts.every((p, i, a) => i === 0 || p.sep >= a[i-1].sep), "separation curve monotonic");
eq(core2.powerCheck(4), null);
ok(core2.powerCheck(510).minR < core2.powerCheck(80).minR, "bigger sample detects smaller link");
ok(core2.scoutCard(prospects[0]).includes("Not a draft grade"), "scout card honest");
console.log(`NFL BreakPoint super tests pass: ${n} assertions total`);
