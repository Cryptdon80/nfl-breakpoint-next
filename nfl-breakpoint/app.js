import { prospects, scoreProspect, generateTrace, analyzeTrace, sensitivity,
  parseTraceCSV, traceToCSV, residualVsForty, rankBoardCSV, ROUTES, separationWindow, powerCheck, scoutCard } from "./core.js";

const $ = (s) => document.querySelector(s);

// Menu. Lines when closed, X when open. Words with small arrows in drawer.
const menuBtn = $("#menuBtn");
const drawer = $("#drawer");
function setMenu(open) {
  drawer.hidden = !open;
  $("#iconOpen").toggleAttribute("hidden", open);
  $("#iconClose").toggleAttribute("hidden", !open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(drawer.hidden));
drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (e) => { if (!drawer.hidden && !drawer.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Typed line. Plain words, no hype.
const lines = ["Brake. Burst. Separate.", "The cut is the tell.", "Draft movement, not mythology."];
let li = 0;
let ci = 0;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduced) {
  $("#typed").textContent = lines[0];
} else {
  setInterval(() => {
    const t = lines[li];
    $("#typed").textContent = "> " + t.slice(0, ++ci);
    if (ci > t.length + 14) {
      li = (li + 1) % lines.length;
      ci = 0;
    }
  }, 70);
}

// Hero cards. First three fictional prospects.
$("#cards").innerHTML = prospects.slice(0, 3).map((p) => {
  const s = scoreProspect(p);
  return `<article class="card">
    <small>${p.pos} / SAMPLE ${p.id} / FICTIONAL</small>
    <strong>${s.score}</strong>
    <p>${p.name}<br>40 yd ${p.forty.toFixed(2)}s. Break rank ${p.breakRank}. Stopwatch rank ${p.stopwatchRank}.</p>
  </article>`;
}).join("");

$("#prospect").innerHTML = prospects
  .map((p) => `<option value="${p.id}">${p.name} / ${p.pos}</option>`)
  .join("");

// Rank table for the full demo cohort.
function rankedRows(sharpness) {
  const scored = prospects.map((p) => scoreProspect(p, sharpness));
  const res = residualVsForty(scored);
  return scored.map((s) => ({ ...s, ...(res.find((r) => r.id === s.id) || {}) }));
}
function renderTable(sharpness) {
  const rows = rankedRows(sharpness);
  $("#rankBody").innerHTML = rows.map((s) => {
    const gap = Math.abs(s.stopwatchRank - s.breakRank);
    return `<tr>
      <td><strong>${s.name}</strong></td><td>${s.pos}</td><td>${s.forty.toFixed(2)}s</td>
      <td>${s.stopwatchRank}</td><td>${s.breakRank}</td><td>${gap}</td><td>${s.score}</td>
      <td>${s.residual > 0 ? "+" : ""}${s.residual}</td><td>${s.quadrant}</td>
      <td class="${s.flagged ? "flag" : "no-flag"}">${s.flagged ? "Film review" : "No flag"}</td>
    </tr>`;
  }).join("");
  $("#residualList").innerHTML = [...rows].sort((a, b) => b.residual - a.residual).map((r) =>
    `<div class="res-row"><div>${r.name} <span>${r.pos}</span></div><span>${r.residual > 0 ? "+" : ""}${r.residual} · ${r.quadrant}</span></div>`).join("");
  drawQuad(rows);
}
function drawQuad(rows) {
  const c = $("#quad"); if (!c) return;
  const x = c.getContext("2d"), W = c.width, H = c.height, pad = 58;
  x.clearRect(0, 0, W, H);
  const xs = rows.map((r) => r.forty), ys = rows.map((r) => r.score);
  const x0 = Math.min(...xs) - 0.03, x1 = Math.max(...xs) + 0.03;
  const y0 = Math.min(...ys) - 6, y1 = Math.max(...ys) + 6;
  const px = (v) => pad + (v - x0) / (x1 - x0) * (W - pad * 1.6);
  const py = (v) => H - pad - (v - y0) / (y1 - y0) * (H - pad * 1.7);
  const med = (arr) => [...arr].sort((a, b) => a - b)[Math.floor(arr.length / 2)];
  const midX = med(xs), midY = med(ys);
  x.fillStyle = "rgba(200,255,61,.35)";
  x.fillRect(px(midX), pad * 0.55, W - pad * 0.6 - px(midX), py(midY) - pad * 0.55);
  x.strokeStyle = "#d8d2c2"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(pad, pad * 0.55); x.lineTo(pad, H - pad); x.lineTo(W - pad * 0.6, H - pad); x.stroke();
  x.setLineDash([5, 6]); x.strokeStyle = "#9aa1ae";
  x.beginPath(); x.moveTo(px(midX), pad * 0.55); x.lineTo(px(midX), H - pad);
  x.moveTo(pad, py(midY)); x.lineTo(W - pad * 0.6, py(midY)); x.stroke(); x.setLineDash([]);
  x.fillStyle = "#666d7a"; x.font = "700 17px system-ui, sans-serif";
  x.fillText("Hidden mover zone", px(midX) + 14, pad * 0.55 + 26);
  x.fillText("40 time, slower to the right", pad, H - 16);
  x.save(); x.translate(20, H / 2); x.rotate(-Math.PI / 2); x.fillText("Brake to Burst Index", -90, 0); x.restore();
  for (const r of rows) {
    x.beginPath(); x.arc(px(r.forty), py(r.score), 15, 0, 7);
    x.fillStyle = r.flagged ? "#3157d5" : "#c9c2ae"; x.fill();
    x.fillStyle = "#fff"; x.font = "900 16px system-ui, sans-serif";
    x.fillText(r.id, px(r.forty) - 5, py(r.score) + 6);
  }
}

let start = performance.now();
function draw(now) {
  const canvas = $("#field");
  const x = canvas.getContext("2d");
  const p = prospects.find((v) => v.id === $("#prospect").value) || prospects[0];
  const sharp = Number($("#sharp").value);
  const s = scoreProspect(p, sharp);

  $("#sharpVal").textContent = String(sharp);
  $("#prospectTitle").textContent = `${p.name}, ${p.pos}`;
  $("#rankSummary").textContent = `Stopwatch rank ${p.stopwatchRank}. Break rank ${p.breakRank}. ${s.flagged ? "Film review flag." : "No film flag."} Fictional demo data.`;
  drawTrace(p, sharp);
  $("#score").textContent = String(s.score);
  $("#verdict").textContent = s.verdict;
  $("#gain").textContent = `+${s.gain.toFixed(2)} yd illustrative separation gain`;
  $("#mBrake").textContent = String(p.decel);
  $("#mBurst").textContent = String(p.accel);
  $("#mRetain").textContent = `${s.retention}%`;
  $("#mGhost").textContent = `${s.ghost.toFixed(1)} yd`;

  x.clearRect(0, 0, 1100, 560);
  x.fillStyle = "#0d3b2e";
  x.fillRect(0, 0, 1100, 560);
  x.strokeStyle = "rgba(255,255,255,.18)";
  x.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    x.beginPath(); x.moveTo(i * 100, 0); x.lineTo(i * 100, 560); x.stroke();
    x.fillStyle = "rgba(255,255,255,.55)";
    x.font = "700 22px ui-monospace, monospace";
    x.fillText(String(i * 5), i * 100 + 12, 36);
  }

  const pts = [];
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    pts.push([90 + u * 760, 430 - Math.sin(u * Math.PI * 0.72) * (120 + sharp * 1.7) - u * u * 150]);
  }
  const ghost = pts.map(([a], i) => [a, 430 - i * 2.1]);

  if ($("#ghostToggle").checked) {
    x.setLineDash([10, 12]);
    x.strokeStyle = "rgba(255,255,255,.65)";
    x.lineWidth = 5;
    x.beginPath();
    ghost.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = "#ffffff";
    x.font = "900 26px system-ui, sans-serif";
    x.fillText("GHOST ROUTE", 110, 505);
  }

  x.strokeStyle = "#c8ff3d";
  x.lineWidth = 10;
  x.lineCap = "round";
  x.beginPath();
  pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
  x.fillStyle = "#c8ff3d";
  x.font = "900 26px system-ui, sans-serif";
  x.fillText("ACTUAL BREAK", 110, 86);

  const elapsed = Number.isFinite(now) ? Math.max(0, now - start) : 0;
  const t = reduced ? 0.62 : (elapsed / 2600) % 1;
  const idx = Math.min(100, Math.max(0, Math.floor(t * 100)));
  const [px, py] = pts[idx];
  x.fillStyle = "#7ea2ff";
  x.beginPath(); x.arc(px - 55, py + 42, 18, 0, 7); x.fill();
  x.fillStyle = "#ffffff";
  x.font = "800 16px system-ui, sans-serif";
  x.fillText("DB", px - 66, py + 88);
  x.beginPath(); x.arc(px, py, 22, 0, 7); x.fill();
  x.fillStyle = "#07111f";
  x.font = "900 20px system-ui, sans-serif";
  x.fillText(p.id, px - 7, py + 7);

  if (!reduced) requestAnimationFrame(draw);
}

function drawTrace(p, sharp) {
  const c = $("#trace");
  if (!c) return;
  const x = c.getContext("2d");
  const w = c.width, h = c.height;
  x.clearRect(0, 0, w, h);
  x.strokeStyle = "#e3ded1"; x.lineWidth = 1;
  for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, h * i / 4); x.lineTo(w, h * i / 4); x.stroke(); }
  // Speed curve comes from the trace engine, not a drawn formula.
  const analysis = analyzeTrace(generateTrace(p, sharp), { window: 3 });
  const speeds = analysis.ok ? analysis.speeds : [];
  const lo = Math.min(...speeds) * 0.92, hi = Math.max(...speeds) * 1.04;
  const pts = speeds.map((v, i) => [i / Math.max(1, speeds.length - 1) * w, h - (v - lo) / (hi - lo) * (h - 18) - 8]);
  x.beginPath(); pts.forEach(([a,b],i)=> i ? x.lineTo(a,b) : x.moveTo(a,b));
  x.lineTo(w,h); x.lineTo(0,h); x.closePath();
  x.fillStyle = "rgba(49,87,213,.12)"; x.fill();
  x.beginPath(); pts.forEach(([a,b],i)=> i ? x.lineTo(a,b) : x.moveTo(a,b));
  x.strokeStyle = "#3157d5"; x.lineWidth = 3; x.lineJoin = "round"; x.stroke();
  const bx = w * (analysis.ok ? analysis.breakIndex / Math.max(1, speeds.length - 1) : 0.5);
  x.setLineDash([5,5]); x.strokeStyle = "#9aa1ae"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(bx,8); x.lineTo(bx,h-8); x.stroke(); x.setLineDash([]);
}

renderTable(72);
requestAnimationFrame(draw);
$("#play").addEventListener("click", () => { start = performance.now(); if (reduced) draw(performance.now()); });
$("#prospect").addEventListener("change", () => { start = performance.now(); if (reduced) draw(performance.now()); });
$("#sharp").addEventListener("input", (e) => { renderTable(Number(e.target.value)); if (reduced) draw(performance.now()); });
$("#ghostToggle").addEventListener("change", () => { if (reduced) draw(performance.now()); });

// Trace Lab. Real computation on generated fictional traces or an uploaded CSV.
let uploadedFrames = null;
$("#compare").innerHTML = prospects.map((p) => `<option value="${p.id}">${p.name}, ${p.pos}</option>`).join("");
$("#compare").value = "B";

function currentProspect() {
  return prospects.find((v) => v.id === $("#prospect").value) || prospects[0];
}
function renderTraceLab() {
  const p = currentProspect();
  const sharp = Number($("#sharp").value);
  const win = Number($("#smoothWin").value);
  const frames = uploadedFrames || generateTrace(p, sharp);
  const r = analyzeTrace(frames, { window: win });
  const status = $("#traceStatus");
  $("#traceSource").textContent = uploadedFrames ? "Your uploaded trace" : "Fictional generated trace";
  if (!r.ok) {
    status.textContent = "Refused. " + r.reason + " No score is shown for a trace that fails the gate.";
    status.classList.add("refused");
    $("#traceGrid").innerHTML = "";
    $("#sensBody").innerHTML = "";
    return;
  }
  status.classList.remove("refused");
  status.textContent = `${r.quality.frames} frames at ${r.quality.medianDt}s steps. Break found at ${r.breakTime}s with a ${r.turnDegrees} degree heading change. Quality gate passed.`;
  const cmpP = prospects.find((v) => v.id === $("#compare").value) || prospects[1];
  const cmp = analyzeTrace(generateTrace(cmpP, sharp), { window: win });
  const card = (label, value, note, delta) => `<article><small>${label}</small><strong>${value}</strong><p>${note}</p>${delta ? `<p class="delta">${delta}</p>` : ""}</article>`;
  const d = (a, b, unit) => cmp.ok ? `vs ${cmpP.name}: ${a - b > 0 ? "+" : ""}${(a - b).toFixed(2)}${unit}` : "";
  $("#traceGrid").innerHTML = [
    card("Entry speed", r.entrySpeed, "Mean speed 0.9 to 0.6s before the break.", d(r.entrySpeed, cmp.entrySpeed, "")),
    card("Slowest point", r.minSpeed, "Lowest speed within 0.2s of the break.", d(r.minSpeed, cmp.minSpeed, "")),
    card("Speed kept", r.retention + "%", "Slowest point as a share of entry speed.", cmp.ok ? `vs ${cmpP.name}: ${r.retention - cmp.retention > 0 ? "+" : ""}${r.retention - cmp.retention} pts` : ""),
    card("Burst gain", "+" + r.burstGain, "Exit speed minus slowest point, 0.2 to 0.4s out.", d(r.burstGain, cmp.burstGain, "")),
    card("Peak brake", r.peakDecel, "Hardest deceleration before the break, units per second squared.", d(r.peakDecel, cmp.peakDecel, "")),
    card("Peak burst", "+" + r.peakAccel, "Hardest reacceleration after the break. Smoothing moves this number, see sensitivity.", d(r.peakAccel, cmp.peakAccel, "")),
    card("Ghost gap", r.ghostGap, "How far a constant speed ghost sits ahead 0.5s after the break.", d(r.ghostGap, cmp.ghostGap, "")),
    card("Path efficiency", r.pathEfficiency, "Straight line distance over path length. Lower means a sharper cut.", d(r.pathEfficiency, cmp.pathEfficiency, "")),
  ].join("");
  $("#sensBody").innerHTML = sensitivity(frames).map((s) => s.error
    ? `<tr><td>${s.window}</td><td colspan="5">${s.error}</td></tr>`
    : `<tr><td>${s.window} frame${s.window > 1 ? "s" : ""}</td><td>${s.breakTime}s</td><td>${s.retention}%</td><td>${s.peakDecel}</td><td>+${s.peakAccel}</td><td>${s.ghostGap}</td></tr>`).join("");
}
function download(name, text, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$("#traceFile").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const parsed = parseTraceCSV(await file.text());
  if (parsed.error && parsed.frames.length < 20) {
    uploadedFrames = null;
    $("#traceStatus").textContent = "Refused. " + parsed.error;
    $("#traceStatus").classList.add("refused");
    return;
  }
  uploadedFrames = parsed.frames;
  renderTraceLab();
});
$("#resetTrace").addEventListener("click", () => { uploadedFrames = null; $("#traceFile").value = ""; renderTraceLab(); });
$("#sampleCsv").addEventListener("click", () => {
  download("breakpoint-sample-trace-fictional.csv", traceToCSV(generateTrace(currentProspect(), Number($("#sharp").value))));
  $("#traceStatus").textContent = "Sample trace downloaded. It is fictional. Edit it, break it, upload it back and watch the gate work.";
});
$("#smoothWin").addEventListener("change", renderTraceLab);
$("#compare").addEventListener("change", renderTraceLab);
$("#prospect").addEventListener("change", renderTraceLab);
$("#sharp").addEventListener("input", renderTraceLab);

$("#exportCsv").addEventListener("click", () => {
  download("breakpoint-rank-board-fictional.csv", rankBoardCSV(rankedRows(Number($("#sharp").value))));
  $("#exportStatus").textContent = "Rank board exported. Every row is labelled fictional_demo in the file.";
});
$("#copyNote").addEventListener("click", async () => {
  const rows = rankedRows(Number($("#sharp").value));
  const flagged = rows.filter((r) => r.flagged);
  const note = [
    "BreakPoint scout note. Fictional demo cohort, not real players.",
    `Film review flags at a 15 place rank gap: ${flagged.map((r) => `${r.name} (${r.pos}, stopwatch ${r.stopwatchRank}, break ${r.breakRank}, index ${r.score}, ${r.quadrant.toLowerCase()})`).join("; ") || "none"}.`,
    "Next step is official Kaggle tracking data after identity verification. No accuracy is claimed until leave one draft class out validation beats 40 time, shuttle and 3 cone baselines.",
  ].join("\n");
  try { await navigator.clipboard.writeText(note); $("#exportStatus").textContent = "Scout note copied, fictional label included."; }
  catch { $("#exportStatus").textContent = note; }
});
renderTraceLab();

// --- Super build pages: Compare, Film Room, Notebook ---
import { compareProspects, filmQueue, bootstrapResidual, weightSensitivity,
  repeatability, rubricPlan, notebookPlan, notebookBudget } from "./core.js";

const opts = prospects.map((p) => `<option value="${p.id}">${p.name} / ${p.pos}</option>`).join("");
$("#cmpA").innerHTML = opts; $("#cmpB").innerHTML = opts;
$("#cmpA").value = "A"; $("#cmpB").value = "D";
function renderCompare() {
  const a = prospects.find((p) => p.id === $("#cmpA").value) || prospects[0];
  const b = prospects.find((p) => p.id === $("#cmpB").value) || prospects[1];
  const sharp = Number($("#sharp").value);
  const c = compareProspects(a, b, sharp);
  $("#cmpTitle").textContent = `${a.name} vs ${b.name}`;
  $("#cmpRows").innerHTML = c.rows.map((r) => {
    const max = Math.max(Math.abs(r.a), Math.abs(r.b), 1);
    return `<div class="cmp-row"><div>${r.label}<small>Leader: ${r.leader}</small></div>
      <strong>${r.a}${r.unit}</strong><strong>${r.b}${r.unit}</strong>
      <span class="leader"><span class="cmp-bar"><i style="width:${Math.round(Math.abs(r.a) / max * 100)}%"></i></span>
      <span class="cmp-bar" style="margin-top:5px"><i style="width:${Math.round(Math.abs(r.b) / max * 100)}%"></i></span></span></div>`;
  }).join("");
  $("#cmpVerdict").textContent = c.verdict;
  $("#weightRows").innerHTML = weightSensitivity(a).map((w) =>
    `<div class="res-row"><div>${w.label}</div><span>${w.score} (${w.delta > 0 ? "+" : ""}${w.delta})</span></div>`).join("");
  const rep = repeatability(a);
  $("#repeatNote").textContent = `${a.name}: speed kept across five cut sharpness settings averages ${rep.mean}% with spread ${rep.spread} points. ${rep.badge}. Fictional traces.`;
}
$("#cmpA").addEventListener("change", renderCompare);
$("#cmpB").addEventListener("change", renderCompare);
$("#sharp").addEventListener("input", renderCompare);
renderCompare();

function renderFilm() {
  const rows = rankedRows(Number($("#sharp").value));
  const queue = filmQueue(rows);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("breakpoint-film") || "{}"); } catch { saved = {}; }
  $("#filmGrid").innerHTML = queue.map((r) => `
    <article class="film-card">
      <small>Priority ${r.priority} · Gap ${r.gap} places · Fictional</small>
      <h3>${r.name}, ${r.pos}</h3>
      <p>Stopwatch rank ${r.stopwatchRank}. Break rank ${r.breakRank}. Index ${r.score}. ${r.quadrant}.</p>
      <p><strong>Question:</strong> ${r.question}</p>
      ${r.checks.map((chk, i) => `<label><input type="checkbox" data-film="${r.id}-${i}" ${saved[r.id + "-" + i] ? "checked" : ""}> ${chk}</label>`).join("")}
    </article>`).join("") || "<p>No film flags at this sharpness.</p>";
  document.querySelectorAll("[data-film]").forEach((box) => box.addEventListener("change", () => {
    let cur = {};
    try { cur = JSON.parse(localStorage.getItem("breakpoint-film") || "{}"); } catch { cur = {}; }
    cur[box.dataset.film] = box.checked;
    localStorage.setItem("breakpoint-film", JSON.stringify(cur));
    $("#filmStatus").textContent = "Tick saved on this device.";
  }));
}
renderFilm();
$("#sharp").addEventListener("input", renderFilm);
$("#clearFilm").addEventListener("click", () => { localStorage.removeItem("breakpoint-film"); renderFilm(); $("#filmStatus").textContent = "Ticks cleared."; });
$("#exportFilm").addEventListener("click", () => {
  const queue = filmQueue(rankedRows(Number($("#sharp").value)));
  const text = ["BreakPoint film queue. Fictional demo cohort.", ...queue.map((r) =>
    `${r.priority}. ${r.name} (${r.pos}) gap ${r.gap}, stopwatch ${r.stopwatchRank}, break ${r.breakRank}, index ${r.score}. ${r.question}`)].join("\n") + "\n";
  download("breakpoint-film-queue-fictional.txt", text, "text/plain");
  $("#filmStatus").textContent = "Film queue exported with fictional label.";
});

const budget = notebookBudget();
$("#budgetRow").innerHTML = `<span>Planned ${budget.words} words of ${budget.wordLimit}</span><span>Planned ${budget.figures} figures, limit fewer than 10</span><span>Deadline 6 Jan 2027, 23:59 UTC</span>`;
$("#rubricRows").innerHTML = rubricPlan.map((r) => `
  <div class="rubric-row"><div><strong>${r.part}</strong><br><small>${r.proof}. ${r.status}.</small></div><strong>${r.weight}%</strong>
  <span class="cmp-bar"><i style="width:${r.weight * 3}%"></i></span></div>`).join("");
const boot = bootstrapResidual(rankedRows(72));
$("#bootstrapNote").textContent = boot
  ? `Residual bootstrap on six fictional prospects: mean ${boot.mean}, 95 percent interval ${boot.lo} to ${boot.hi}, ${boot.iters} resamples. ${boot.note}`
  : "Bootstrap needs at least three residuals.";
$("#notebookSteps").innerHTML = notebookPlan.map((s, i) => `
  <article class="step-card"><b>${String(i + 1).padStart(2, "0")} ${s.step}</b>
  <p>${s.detail}.</p><p><strong>${s.words} words · ${s.figures} figure${s.figures === 1 ? "" : "s"}</strong></p></article>`).join("");

// Depth page: separation window, power check, scout card.
(function(){
  const ps=$("#depthProspect"), rs=$("#depthRoute"); if(!ps) return;
  ps.innerHTML=prospects.map(p=>`<option value="${p.id}">${p.name} (${p.pos})</option>`).join("");
  rs.innerHTML=ROUTES.map(r=>`<option value="${r.id}"${r.id==="out"?" selected":""}>${r.label}, ${r.angle} degree break</option>`).join("");
  function draw(){
    const p=prospects.find(x=>x.id===ps.value)||prospects[0];
    const ms=Number($("#depthReact").value);
    $("#depthReactVal").textContent=ms+" ms";
    const w=separationWindow(p,rs.value,ms);
    const max=Math.max(2.5,w.peakSep*1.15);
    const X=t=>28+t/1.5*278, Y=s=>148-s/max*128;
    const line=w.pts.map(pt=>X(pt.t).toFixed(1)+","+Y(pt.sep).toFixed(1)).join(" ");
    $("#depthChart").innerHTML=
      `<line x1="28" y1="${Y(1.5)}" x2="306" y2="${Y(1.5)}" stroke="#b7b09a" stroke-dasharray="4 4"/>`+
      `<text x="30" y="${Y(1.5)-5}" font-size="10" fill="#7a808d">1.5 yd, open enough to throw</text>`+
      `<polyline points="${line}" fill="none" stroke="#3157d5" stroke-width="3.5" stroke-linecap="round"/>`+
      w.pts.map(pt=>`<circle cx="${X(pt.t)}" cy="${Y(pt.sep)}" r="3.4" fill="#65a30d"/>`).join("")+
      `<text x="28" y="166" font-size="10" fill="#7a808d">seconds after the break</text>`;
    $("#depthVerdict").textContent=`Peak separation ${w.peakSep} yd at ${w.peakAt}s. Open window ${w.windowSec}s. Speed kept through the cut ${w.speedKept} percent. ${w.verdict}`;
    $("#depthNote").textContent=w.route.note+" "+w.note;
  }
  [ps,rs].forEach(el=>el.addEventListener("change",draw));
  $("#depthReact").addEventListener("input",draw); draw();
  $("#powerRows").innerHTML=[40,80,160,320,510].map(n=>{const r=powerCheck(n);
    return `<div class="power-row"><b>n = ${n}</b><span>smallest detectable link r = ${r.minR}</span><small>${r.verdict}</small></div>`;}).join("");
  $("#scoutCopy").addEventListener("click",async()=>{
    const p=prospects.find(x=>x.id===ps.value)||prospects[0];
    try{ await navigator.clipboard.writeText(scoutCard(p)); $("#scoutMsg").textContent=" Scout card copied."; }
    catch{ $("#scoutMsg").textContent=" Copy blocked by the browser. The card text is in core.js scoutCard."; }
  });
})();
