// BreakPoint core logic. Demo only. No Kaggle data is used here.
// Every prospect below is fictional and every score is illustrative
// until the model is fitted on the official tracking files.

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function speedRetention(entrySpeed, exitSpeed) {
  if (!Number.isFinite(entrySpeed) || !Number.isFinite(exitSpeed) || entrySpeed <= 0) return null;
  return clamp((exitSpeed / entrySpeed) * 100, 0, 100);
}

// Brake to Burst Index. Inputs are percentiles from 0 to 100 for
// deceleration, acceleration and balance, plus entry and exit speed.
// Weights are a starting hypothesis to test, not a fitted result.
export function brakeBurst({ entrySpeed, exitSpeed, decel, accel, balance }) {
  const retain = speedRetention(entrySpeed, exitSpeed);
  if (retain === null) return null;
  const parts = [decel, accel, balance];
  if (parts.some((v) => !Number.isFinite(v))) return null;
  const score =
    0.32 * clamp(decel, 0, 100) +
    0.32 * clamp(accel, 0, 100) +
    0.2 * retain +
    0.16 * clamp(balance, 0, 100);
  return Math.round(score);
}

// Illustrative only. This line exists so the demo can show direction.
// It must be replaced by a fitted estimate with intervals on real data.
export function separationGain(score) {
  if (!Number.isFinite(score)) return null;
  return +(0.18 + (clamp(score, 0, 100) / 100) * 0.92).toFixed(2);
}

export function ghostGap(score, sharpness = 72) {
  if (!Number.isFinite(score)) return null;
  return +((score / 38) * (0.7 + clamp(sharpness, 20, 100) / 200)).toFixed(1);
}

export function verdict(score) {
  if (!Number.isFinite(score)) return "No score. The trace is not clean enough to judge.";
  if (score >= 82) return "Draft the break, not the stopwatch.";
  if (score >= 68) return "Movement looks real. Scheme fit still matters.";
  return "Fast in a line. A question at the cut.";
}

// Refuse to score noisy traces. Scouts need the gap named, not hidden.
export function qualityGate({ frames, missingFrames, jitter }) {
  if (!Number.isFinite(frames) || frames < 20) {
    return { ok: false, reason: "Too few frames to locate the break." };
  }
  const missingRate = missingFrames / frames;
  if (missingRate > 0.15) {
    return { ok: false, reason: "Too many missing frames near the cut." };
  }
  if (Number.isFinite(jitter) && jitter > 0.45) {
    return { ok: false, reason: "Position jitter is too high to trust deceleration." };
  }
  return { ok: true, reason: "Trace passes the demo quality gate." };
}

export function rankDisagreement(stopwatchRank, breakRank) {
  if (!Number.isFinite(stopwatchRank) || !Number.isFinite(breakRank)) return null;
  return Math.abs(stopwatchRank - breakRank);
}

export function flagForFilm(stopwatchRank, breakRank, threshold = 15) {
  const gap = rankDisagreement(stopwatchRank, breakRank);
  if (gap === null) return false;
  return gap >= threshold;
}

export function percentileRank(value, cohort) {
  if (!Number.isFinite(value) || !Array.isArray(cohort) || cohort.length === 0) return null;
  const below = cohort.filter((v) => v < value).length;
  const equal = cohort.filter((v) => v === value).length;
  return Math.round(((below + 0.5 * equal) / cohort.length) * 100);
}

export function scoreProspect(p, sharpness = 72) {
  const decel = clamp(p.decel * (0.75 + clamp(sharpness, 20, 100) / 200), 0, 100);
  const score = brakeBurst({
    entrySpeed: p.entry,
    exitSpeed: p.exit,
    decel,
    accel: p.accel,
    balance: p.balance,
  });
  return {
    ...p,
    score,
    retention: Math.round(speedRetention(p.entry, p.exit)),
    gain: separationGain(score),
    ghost: ghostGap(score, sharpness),
    verdict: verdict(score),
    flagged: flagForFilm(p.stopwatchRank, p.breakRank),
  };
}

// Fictional demo cohort. Names, ranks and numbers are invented for layout
// and interaction testing. They are not NFL players and not results.
export const prospects = [
  { id: "A", name: "Prospect A", pos: "WR", entry: 9.4, exit: 7.8, decel: 91, accel: 88, balance: 84, forty: 4.46, stopwatchRank: 18, breakRank: 3, color: "#c8ff3d" },
  { id: "B", name: "Prospect B", pos: "DB", entry: 9.1, exit: 6.9, decel: 76, accel: 94, balance: 79, forty: 4.38, stopwatchRank: 4, breakRank: 21, color: "#ff7a45" },
  { id: "C", name: "Prospect C", pos: "WR", entry: 8.7, exit: 7.5, decel: 84, accel: 81, balance: 93, forty: 4.55, stopwatchRank: 27, breakRank: 8, color: "#55d6ff" },
  { id: "D", name: "Prospect D", pos: "DB", entry: 9.6, exit: 7.1, decel: 68, accel: 73, balance: 71, forty: 4.34, stopwatchRank: 2, breakRank: 19, color: "#ffd166" },
  { id: "E", name: "Prospect E", pos: "WR", entry: 8.9, exit: 7.9, decel: 88, accel: 86, balance: 90, forty: 4.51, stopwatchRank: 22, breakRank: 5, color: "#ff9ecf" },
  { id: "F", name: "Prospect F", pos: "DB", entry: 9.0, exit: 7.4, decel: 82, accel: 79, balance: 85, forty: 4.44, stopwatchRank: 14, breakRank: 12, color: "#8be9ff" },
];

// ---------------------------------------------------------------------------
// Real trace engine. This part computes from positions, not percentiles.
// Input frames are {t, x, y} in seconds and yards (or metres, kept consistent).
// The same functions run on a fictional generated trace in the demo and on a
// CSV a user uploads. On Kaggle data the notebook plan applies the same steps
// to official files. Nothing here has seen official data yet.

export function parseTraceCSV(text) {
  if (typeof text !== "string" || !text.trim()) return { frames: [], error: "Empty file." };
  const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { frames: [], error: "Need a header row plus data rows." };
  const head = lines[0].toLowerCase().split(",").map((s) => s.trim().replace(/[^a-z_]/g, ""));
  const pick = (names) => head.findIndex((h) => names.includes(h));
  const ti = pick(["t", "time", "timestamp", "seconds", "frame_time"]);
  const xi = pick(["x", "pos_x", "x_position", "field_x"]);
  const yi = pick(["y", "pos_y", "y_position", "field_y"]);
  if (xi < 0 || yi < 0) return { frames: [], error: "CSV needs x and y columns. A t or time column is optional." };
  const frames = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(",");
    const x = Number(cells[xi]); const y = Number(cells[yi]);
    const t = ti >= 0 ? Number(cells[ti]) : (i - 1) * 0.1;
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(t)) frames.push({ t, x, y });
  }
  frames.sort((a, b) => a.t - b.t);
  if (frames.length < 20) return { frames, error: "Fewer than 20 usable frames. The quality gate refuses this trace." };
  return { frames, error: null };
}

export function traceQuality(frames) {
  const reasons = [];
  if (!Array.isArray(frames) || frames.length < 20) reasons.push("Too few frames to locate the break.");
  let duplicates = 0, gaps = 0, impossible = 0, maxSpeed = 0;
  const dts = [];
  for (let i = 1; i < (frames?.length || 0); i++) {
    const dt = frames[i].t - frames[i - 1].t;
    if (dt <= 0) duplicates++;
    else {
      dts.push(dt);
      const d = Math.hypot(frames[i].x - frames[i - 1].x, frames[i].y - frames[i - 1].y);
      const v = d / dt; maxSpeed = Math.max(maxSpeed, v);
      if (v > 14) impossible++; // yards or metres per second, beyond elite sprint speed
    }
  }
  const medianDt = dts.length ? [...dts].sort((a, b) => a - b)[Math.floor(dts.length / 2)] : 0;
  for (const dt of dts) if (medianDt && dt > medianDt * 2.5) gaps++;
  if (duplicates) reasons.push(`${duplicates} duplicate or backwards timestamps.`);
  if (gaps > Math.max(2, frames.length * 0.05)) reasons.push(`${gaps} sampling gaps wider than 2.5 times the median step.`);
  if (impossible) reasons.push(`${impossible} steps faster than 14 units per second. Check units or tracking swaps.`);
  return { ok: reasons.length === 0, reasons, frames: frames?.length || 0, medianDt: +medianDt.toFixed(3), gaps, duplicates, impossible, maxSpeed: +maxSpeed.toFixed(2) };
}

const smooth = (vals, w) => {
  if (!w || w < 2) return vals.slice();
  const half = Math.floor(w / 2);
  return vals.map((_, i) => {
    let s = 0, c = 0;
    for (let j = i - half; j <= i + half; j++) {
      // Linear extrapolation at edges, so smoothing does not fake a stop.
      const v = j < 0 ? vals[0] + (vals[0] - vals[1]) * -j
        : j >= vals.length ? vals[vals.length - 1] + (vals[vals.length - 1] - vals[vals.length - 2]) * (j - vals.length + 1)
        : vals[j];
      s += v; c++;
    }
    return s / c;
  });
};

export function analyzeTrace(frames, { window = 3 } = {}) {
  const q = traceQuality(frames);
  if (!q.ok) return { ok: false, quality: q, reason: q.reasons.join(" ") };
  const xs = smooth(frames.map((f) => f.x), window);
  const ys = smooth(frames.map((f) => f.y), window);
  const n = frames.length;
  const speed = [], heading = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dt = frames[b].t - frames[a].t || 0.1;
    const vx = (xs[b] - xs[a]) / dt, vy = (ys[b] - ys[a]) / dt;
    speed.push(Math.hypot(vx, vy)); heading.push(Math.atan2(vy, vx));
  }
  // Break point: largest heading change over a 0.4s span in the middle 80 percent.
  const span = Math.max(2, Math.round(0.3 / (q.medianDt || 0.1)));
  let breakIdx = Math.floor(n / 2), bestTurn = -1;
  for (let i = Math.floor(n * 0.1); i < n * 0.9; i++) {
    const a = heading[Math.max(0, i - span)], b = heading[Math.min(n - 1, i + span)];
    let turn = Math.abs(b - a); if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (turn > bestTurn) { bestTurn = turn; breakIdx = i; }
  }
  const at = (sec) => clamp(breakIdx + Math.round(sec / (q.medianDt || 0.1)), 0, n - 1);
  const mean = (arr) => arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length);
  const entrySpeed = mean(speed.slice(at(-0.9), at(-0.6) + 1));
  const minSpeed = Math.min(...speed.slice(at(-0.2), at(0.2) + 1));
  const exitSpeed = mean(speed.slice(at(0.2), at(0.4) + 1));
  let peakDecel = 0, peakAccel = 0;
  for (let i = at(-0.6); i <= at(0.6); i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const acc = (speed[b] - speed[a]) / ((frames[b].t - frames[a].t) || 0.1);
    if (i <= breakIdx) peakDecel = Math.min(peakDecel, acc); else peakAccel = Math.max(peakAccel, acc);
  }
  // Ghost: leave the break point at entry speed along the exit heading.
  // Gap is how far ahead that ghost sits 0.5s after the break, in trace units.
  const gi = at(0.5);
  const ghostX = xs[breakIdx] + Math.cos(heading[gi]) * entrySpeed * (frames[gi].t - frames[breakIdx].t);
  const ghostY = ys[breakIdx] + Math.sin(heading[gi]) * entrySpeed * (frames[gi].t - frames[breakIdx].t);
  const ghostGapUnits = Math.hypot(ghostX - xs[gi], ghostY - ys[gi]);
  const pathLen = xs.reduce((s, _, i) => i ? s + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]) : s, 0);
  const straight = Math.hypot(xs[n - 1] - xs[0], ys[n - 1] - ys[0]);
  return {
    ok: true, quality: q, window,
    breakTime: +frames[breakIdx].t.toFixed(2), breakIndex: breakIdx,
    turnDegrees: Math.round(bestTurn * 180 / Math.PI),
    entrySpeed: +entrySpeed.toFixed(2), minSpeed: +minSpeed.toFixed(2), exitSpeed: +exitSpeed.toFixed(2),
    retention: Math.round(clamp(minSpeed / entrySpeed * 100, 0, 100)), // speed kept at the slowest point of the cut
    burstGain: +(exitSpeed - minSpeed).toFixed(2),
    peakDecel: +peakDecel.toFixed(2), peakAccel: +peakAccel.toFixed(2),
    ghostGap: +ghostGapUnits.toFixed(2),
    pathEfficiency: +(straight / Math.max(pathLen, 0.001)).toFixed(3),
    duration: +(frames[n - 1].t - frames[0].t).toFixed(2),
    speeds: speed.map((v) => +v.toFixed(2)),
  };
}

export function sensitivity(frames) {
  return [1, 3, 5].map((window) => {
    const r = analyzeTrace(frames, { window });
    return r.ok
      ? { window, retention: r.retention, peakDecel: r.peakDecel, peakAccel: r.peakAccel, ghostGap: r.ghostGap, breakTime: r.breakTime }
      : { window, error: r.reason };
  });
}

// Deterministic fictional trace for a demo prospect. A route that runs upfield,
// brakes into a cut whose sharpness follows the slider, then bursts out.
// Speed profile follows the prospect entry and exit speeds. Labelled fictional
// everywhere it is shown. It exists so the trace engine has honest input.
export function generateTrace(p, sharpness = 72) {
  const frames = [];
  const turn = (40 + clamp(sharpness, 20, 100) * 0.55) * Math.PI / 180; // heading change at cut
  const brakeDepth = clamp(1 - p.exit / p.entry, 0.05, 0.45);
  let x = 0, y = 0;
  for (let i = 0; i <= 40; i++) {
    const t = i * 0.1;
    const u = i / 40; // break at u 0.5
    const dip = Math.exp(-Math.pow((u - 0.5) / (u < 0.5 ? 0.13 : 0.12), 2)) * brakeDepth;
    const ramp = u < 0.25 ? 0.82 + u * 0.72 : 1;
    const recover = u > 0.5 ? 1 + Math.min(0.04, (p.accel - 70) / 500) * Math.min(1, (u - 0.5) / 0.2) : 1;
    const speed = p.entry * ramp * (1 - dip) * recover;
    const heading = u < 0.5 ? Math.PI / 2 : Math.PI / 2 - turn * Math.min(1, (u - 0.5) / 0.08);
    if (i > 0) { x += Math.cos(heading) * speed * 0.1; y += Math.sin(heading) * speed * 0.1; }
    frames.push({ t: +t.toFixed(1), x: +x.toFixed(3), y: +y.toFixed(3) });
  }
  return frames;
}

export function traceToCSV(frames) {
  return "t,x,y\n" + frames.map((f) => `${f.t},${f.x},${f.y}`).join("\n") + "\n";
}

// Simple OLS residual: how much of the break score the 40 time cannot explain.
// Positive residual with a slow 40 is the hidden mover case. Demo cohort only
// until fitted on official data with draft class folds.
export function residualVsForty(rows) {
  const pts = rows.filter((r) => Number.isFinite(r.forty) && Number.isFinite(r.score));
  if (pts.length < 3) return [];
  const mx = pts.reduce((s, r) => s + r.forty, 0) / pts.length;
  const my = pts.reduce((s, r) => s + r.score, 0) / pts.length;
  const den = pts.reduce((s, r) => s + (r.forty - mx) ** 2, 0);
  const slope = den ? pts.reduce((s, r) => s + (r.forty - mx) * (r.score - my), 0) / den : 0;
  return pts.map((r) => {
    const predicted = my + slope * (r.forty - mx);
    const residual = +(r.score - predicted).toFixed(1);
    const med = (k) => [...pts].sort((a, b) => a[k] - b[k])[Math.floor(pts.length / 2)][k];
    const fast = r.forty <= med("forty"), breaks = r.score >= med("score");
    const quadrant = breaks
      ? (fast ? "Fast and breaks well" : "Hidden mover")
      : (fast ? "Workout mismatch risk" : "Below both lines");
    return { ...r, predicted: +predicted.toFixed(1), residual, quadrant };
  });
}

export function rankBoardCSV(rows) {
  const head = "prospect,position,forty,stopwatch_rank,break_rank,gap,index,flag,residual_vs_forty,quadrant,data_status";
  const body = rows.map((r) => [r.name, r.pos, r.forty.toFixed(2), r.stopwatchRank, r.breakRank,
    Math.abs(r.stopwatchRank - r.breakRank), r.score, r.flagged ? "film_review" : "none",
    r.residual ?? "", r.quadrant ? `"${r.quadrant}"` : "", "fictional_demo"].join(","));
  return head + "\n" + body.join("\n") + "\n";
}

// --- Super build depth. Still fictional demo cohort, real computation. ---
export function compareProspects(a,b,sharpness=72){
  if(!a||!b) return null;
  const sa=scoreProspect(a,sharpness), sb=scoreProspect(b,sharpness);
  const ta=analyzeTrace(generateTrace(a,sharpness)), tb=analyzeTrace(generateTrace(b,sharpness));
  const rows=[
    ["Brake to Burst Index",sa.score,sb.score,"pts"],["40 time",a.forty,b.forty,"s"],
    ["Brake percentile",a.decel,b.decel,""],["Burst percentile",a.accel,b.accel,""],
    ["Balance percentile",a.balance,b.balance,""],["Speed kept",sa.retention,sb.retention,"%"],
    ["Trace speed kept",ta.retention,tb.retention,"%"],["Ghost gap",ta.ghostGap,tb.ghostGap," yd"],
    ["Rank gap",Math.abs(a.stopwatchRank-a.breakRank),Math.abs(b.stopwatchRank-b.breakRank)," places"]];
  return {a:sa,b:sb,rows:rows.map(([label,va,vb,unit])=>({label,a:va,b:vb,unit,delta:+(va-vb).toFixed(2),leader:va===vb?"Tie":(label==="40 time"?(va<vb?a.name:b.name):(va>vb?a.name:b.name))})),
    verdict:sa.score===sb.score?"Dead even on the demo index. Film decides.":`${sa.score>sb.score?a.name:b.name} leads the demo index by ${Math.abs(sa.score-sb.score)} points. Fictional cohort, not a draft call.`};
}
export function filmQueue(rows,threshold=15){
  return rows.filter(r=>Math.abs(r.stopwatchRank-r.breakRank)>=threshold)
    .sort((x,y)=>Math.abs(y.stopwatchRank-y.breakRank)-Math.abs(x.stopwatchRank-x.breakRank))
    .map((r,i)=>({...r,priority:i+1,gap:Math.abs(r.stopwatchRank-r.breakRank),
      checks:["First break against press","Break against off coverage","Exit speed with a defender on the hip","One rep where the break failed"],
      question:r.breakRank<r.stopwatchRank?"Does the break create separation the 40 missed?":"Does the cut waste the speed the 40 promised?"}));
}
export function bootstrapResidual(rows,iters=400,seed=7){
  const pts=rows.filter(r=>Number.isFinite(r.residual));
  if(pts.length<3) return null;
  let s=seed>>>0; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const means=[];
  for(let i=0;i<iters;i++){let sum=0;for(let j=0;j<pts.length;j++)sum+=pts[Math.floor(rnd()*pts.length)].residual;means.push(sum/pts.length);}
  means.sort((a,b)=>a-b);
  const q=p=>+means[Math.min(means.length-1,Math.floor(p*means.length))].toFixed(2);
  return {iters,n:pts.length,mean:+(pts.reduce((a,r)=>a+r.residual,0)/pts.length).toFixed(2),lo:q(.025),hi:q(.975),note:"Fictional cohort bootstrap. Shows the method, proves nothing about real prospects."};
}
export function weightSensitivity(p){
  const base=scoreProspect(p).score;
  const variants=[["Brake heavy",{decel:p.decel+10}],["Burst heavy",{accel:p.accel+10}],["Balance heavy",{balance:p.balance+10}],["Brake light",{decel:p.decel-10}],["Burst light",{accel:p.accel-10}]];
  return variants.map(([label,patch])=>({label,score:scoreProspect({...p,...patch}).score,delta:scoreProspect({...p,...patch}).score-base}));
}
export function repeatability(p,sharpnessList=[45,60,72,85,100]){
  const runs=sharpnessList.map(s=>analyzeTrace(generateTrace(p,s))).filter(r=>r.ok);
  const vals=runs.map(r=>r.retention);
  const mean=vals.reduce((a,b)=>a+b,0)/Math.max(1,vals.length);
  const sd=Math.sqrt(vals.reduce((a,v)=>a+(v-mean)**2,0)/Math.max(1,vals.length));
  return {runs:runs.length,retentions:vals,mean:+mean.toFixed(1),spread:+sd.toFixed(1),badge:sd<=3?"Stable across cut sharpness":sd<=6?"Watch the spread":"Unstable, downweight the flag"};
}
export function batchAnalyze(list){
  return list.map(({name,frames})=>{const r=analyzeTrace(frames);return r.ok?{name,ok:true,retention:r.retention,ghostGap:r.ghostGap,breakTime:r.breakTime}:{name,ok:false,reason:r.reason};});
}
export const rubricPlan=[
 {part:"Football",weight:30,proof:"One film decision a scout can make Monday",status:"Story ready, data pending"},
 {part:"Data science",weight:30,proof:"Leave one draft class out, baselines first",status:"Engine ready, data pending"},
 {part:"Writeup",weight:20,proof:"Under 2,000 words, one question, honest limits",status:"Draft outline ready"},
 {part:"Visualization",weight:20,proof:"Fewer than 10 figures, ghost gap picture leads",status:"Demo visuals ready"}];
export const notebookPlan=[
 {step:"Load and assert",detail:"Column checks stop instead of guessing",words:150,figures:0},
 {step:"Quality gate",detail:"Refuse noisy traces with named reasons",words:200,figures:1},
 {step:"Break engine",detail:"Heading change finds the cut, ghost gap measured",words:350,figures:2},
 {step:"Baselines",detail:"40 time, shuttle, 3 cone before any new claim",words:300,figures:1},
 {step:"Validation",detail:"Leave one draft class out, bootstrap intervals",words:400,figures:2},
 {step:"Film decision",detail:"Rank disagreement queue, limits, next test",words:300,figures:1}];
export function notebookBudget(plan=notebookPlan){
  return {words:plan.reduce((a,s)=>a+s.words,0),figures:plan.reduce((a,s)=>a+s.figures,0),wordLimit:2000,figureLimit:9};
}

// --- Super cycle: separation window, power check, scout card ---
// Route families a scout actually calls. Break angle and stem length set how
// much speed the cut must shed. These are planning shapes, not playbook data.
export const ROUTES=[
 {id:"slant",label:"Slant",angle:45,stem:5,note:"Quick inside break. Separation is won in the first three steps."},
 {id:"out",label:"Out",angle:90,stem:10,note:"Hard sideline break. Braking quality shows up as drift toward the boundary."},
 {id:"comeback",label:"Comeback",angle:150,stem:14,note:"Near full stop and return. The purest brake test on the tree."},
 {id:"curl",label:"Curl",angle:135,stem:12,note:"Sit in the window. Balance at the top decides if the throw fits."},
 {id:"dig",label:"Dig",angle:80,stem:12,note:"Deep in breaker. Burst out of the cut carries across the middle."}];
// Separation window: receiver bursts out of the break while a mirror defender
// reacts after a delay, then chases at a fraction of receiver top speed.
// Every input is fictional demo data. The shape is the point, not the yards.
export function separationWindow(p,routeId="out",reactionMs=220){
  const route=ROUTES.find(r=>r.id===routeId)||ROUTES[1];
  const react=Math.min(600,Math.max(0,reactionMs))/1000;
  const top=40/p.forty*1.18; // rough top speed in yd/s from a fictional 40
  const kept=Math.min(.95,Math.max(.4,(p.exit/p.entry)*(1-route.angle/900)));
  const v0=top*kept, tau=.55-p.accel/100*.3; // burst time constant, sharper burst recovers faster
  const dist=(t,vTop,vStart,tc)=>t<=0?0:vTop*t-(vTop-vStart)*tc*(1-Math.exp(-t/tc));
  const pts=[];
  for(let i=0;i<=10;i++){
    const t=i*.15;
    const rx=dist(t,top,v0,tau);
    // Defender carries stem momentum, then pays the reaction delay as a
    // slower redirect, not as standing still. That keeps the gap honest.
    const dx=dist(t,top*.97,top*kept*Math.max(.35,1-react*1.4),tau+react);
    pts.push({t:+t.toFixed(2),sep:+Math.max(0,rx-dx).toFixed(2)});
  }
  const peak=pts.reduce((a,b)=>b.sep>a.sep?b:a,pts[0]);
  const open=pts.filter(x=>x.sep>=1.5);
  return {route,pts,peakSep:peak.sep,peakAt:peak.t,
    windowSec:open.length?+(open[open.length-1].t-open[0].t+.15).toFixed(2):0,
    speedKept:Math.round(kept*100),
    verdict:peak.sep>=2?"Throw window opens wide. Check it on film against press.":peak.sep>=1.2?"Window opens, timing has to be right.":"Window barely opens. The break is not buying space in this shape.",
    note:"Fictional prospect, mirror defender model. A teaching shape until official tracking replaces it."};
}
// Honest power check. Smallest correlation a sample can reliably detect at
// 5 percent significance and 80 percent power, Fisher z approximation.
export function powerCheck(n){
  if(!Number.isFinite(n)||n<8) return null;
  const r=Math.tanh(2.8/Math.sqrt(n-3));
  return {n,minR:+r.toFixed(2),
    verdict:r<=.2?"Can spot a small link.":r<=.35?"Only a medium link will show. Split by position with care.":"Only a large link will show. Pool years or say less."};
}
export function scoutCard(p){
  const s=scoreProspect(p), w=separationWindow(p,"out",220);
  return ["BreakPoint scout card (fictional demo)","Prospect: "+p.name+" ("+p.pos+")",
   "40 time "+p.forty+"s, stopwatch rank "+p.stopwatchRank+", break rank "+p.breakRank,
   "Brake to Burst Index "+s.score+", speed kept "+s.retention+" percent",
   "Out route window: peak separation "+w.peakSep+" yd at "+w.peakAt+"s, open "+w.windowSec+"s",
   "Film question: "+(p.breakRank<p.stopwatchRank?"Does the break create separation the 40 missed?":"Does the cut waste the speed the 40 promised?"),
   "Not a draft grade. Demo data only, official tracking still pending."].join("\n");
}
