"""BreakPoint metric engine for the Kaggle notebook.

Status: written before data access. Kaggle identity verification is a step
only DoN can complete, so no official file has been read by this code yet.
Column names below come from the competition data description summary and
must be asserted against the real files before any result is reported.
If a column is missing, this code stops and names it. It never guesses.

Pure standard library on purpose. The notebook can add pandas for display,
but the metric math stays auditable without it.
"""
import csv
import math
from collections import defaultdict

EXPECTED_COMBINE_TRACKING = ["draft_year", "event_id", "nfl_id", "entity_type", "time", "drill_type"]


def assert_columns(fieldnames, expected, label):
    missing = [c for c in expected if c not in (fieldnames or [])]
    if missing:
        raise SystemExit(f"{label} is missing expected columns {missing}. "
                         f"Found {fieldnames}. Update the plan, do not rename by guess.")
    return True


def quality_gate(frames):
    """frames: list of dicts with t, x, y sorted by t. Returns (ok, reasons)."""
    reasons = []
    if len(frames) < 20:
        reasons.append("too few frames")
    dts, impossible, duplicates = [], 0, 0
    for a, b in zip(frames, frames[1:]):
        dt = b["t"] - a["t"]
        if dt <= 0:
            duplicates += 1
            continue
        dts.append(dt)
        if math.hypot(b["x"] - a["x"], b["y"] - a["y"]) / dt > 14:
            impossible += 1
    if duplicates:
        reasons.append(f"{duplicates} duplicate timestamps")
    if impossible:
        reasons.append(f"{impossible} impossible speed steps")
    if dts:
        med = sorted(dts)[len(dts) // 2]
        gaps = sum(1 for dt in dts if dt > med * 2.5)
        if gaps > max(2, len(frames) * 0.05):
            reasons.append(f"{gaps} sampling gaps")
    return (not reasons), reasons


def _smooth(vals, window):
    if window < 2:
        return list(vals)
    half = window // 2
    out = []
    for i in range(len(vals)):
        def at(j):
            if j < 0:
                return vals[0] + (vals[0] - vals[1]) * -j
            if j >= len(vals):
                return vals[-1] + (vals[-1] - vals[-2]) * (j - len(vals) + 1)
            return vals[j]
        chunk = [at(j) for j in range(i - half, i + half + 1)]
        out.append(sum(chunk) / len(chunk))
    return out


def analyze_trace(frames, window=3):
    """Same definitions as core.js analyzeTrace. Keep the two in step."""
    ok, reasons = quality_gate(frames)
    if not ok:
        return {"ok": False, "reasons": reasons}
    xs = _smooth([f["x"] for f in frames], window)
    ys = _smooth([f["y"] for f in frames], window)
    n = len(frames)
    speed, heading = [], []
    for i in range(n):
        a, b = max(0, i - 1), min(n - 1, i + 1)
        dt = frames[b]["t"] - frames[a]["t"] or 0.1
        vx, vy = (xs[b] - xs[a]) / dt, (ys[b] - ys[a]) / dt
        speed.append(math.hypot(vx, vy))
        heading.append(math.atan2(vy, vx))
    dts = [frames[i + 1]["t"] - frames[i]["t"] for i in range(n - 1)]
    median_dt = sorted(dts)[len(dts) // 2] or 0.1
    span = max(2, round(0.3 / median_dt))
    break_idx, best = n // 2, -1.0
    for i in range(int(n * 0.1), int(n * 0.9)):
        turn = abs(heading[min(n - 1, i + span)] - heading[max(0, i - span)])
        if turn > math.pi:
            turn = 2 * math.pi - turn
        if turn > best:
            best, break_idx = turn, i

    def at(sec):
        return max(0, min(n - 1, break_idx + round(sec / median_dt)))

    def mean(vals):
        return sum(vals) / max(1, len(vals))

    entry = mean(speed[at(-0.9):at(-0.6) + 1])
    slowest = min(speed[at(-0.2):at(0.2) + 1])
    exit_speed = mean(speed[at(0.2):at(0.4) + 1])
    peak_decel, peak_accel = 0.0, 0.0
    for i in range(at(-0.6), at(0.6) + 1):
        a, b = max(0, i - 1), min(n - 1, i + 1)
        acc = (speed[b] - speed[a]) / ((frames[b]["t"] - frames[a]["t"]) or 0.1)
        if i <= break_idx:
            peak_decel = min(peak_decel, acc)
        else:
            peak_accel = max(peak_accel, acc)
    gi = at(0.5)
    ghost_x = xs[break_idx] + math.cos(heading[gi]) * entry * (frames[gi]["t"] - frames[break_idx]["t"])
    ghost_y = ys[break_idx] + math.sin(heading[gi]) * entry * (frames[gi]["t"] - frames[break_idx]["t"])
    return {
        "ok": True,
        "break_time": round(frames[break_idx]["t"], 2),
        "turn_degrees": round(best * 180 / math.pi),
        "entry_speed": round(entry, 2),
        "min_speed": round(slowest, 2),
        "exit_speed": round(exit_speed, 2),
        "retention": round(max(0, min(100, slowest / entry * 100))) if entry else None,
        "burst_gain": round(exit_speed - slowest, 2),
        "peak_decel": round(peak_decel, 2),
        "peak_accel": round(peak_accel, 2),
        "ghost_gap": round(math.hypot(ghost_x - xs[gi], ghost_y - ys[gi]), 2),
    }


def load_attempts(path, x_col="x", y_col="y", time_col="time"):
    """Group a combine_tracking style CSV into attempts.

    The real x and y column names must be confirmed from the data dictionary
    after download. Defaults are placeholders that assert_columns will catch.
    """
    attempts = defaultdict(list)
    with open(path, newline="") as fh:
        reader = csv.DictReader(fh)
        assert_columns(reader.fieldnames, EXPECTED_COMBINE_TRACKING + [x_col, y_col], path)
        for row in reader:
            if row.get("entity_type") not in (None, "", "PLAYER"):
                continue
            key = (row["nfl_id"], row["event_id"], row["drill_type"], row["draft_year"])
            try:
                attempts[key].append({"t": float(row[time_col]), "x": float(row[x_col]), "y": float(row[y_col])})
            except (TypeError, ValueError):
                continue
    for frames in attempts.values():
        frames.sort(key=lambda f: f["t"])
    return attempts


def leave_one_class_out(rows, years=(2023, 2024, 2025)):
    """Yield (held_out_year, train_rows, test_rows). Validation by draft class,
    never random rows, so one class cannot leak into its own test."""
    for year in years:
        test = [r for r in rows if r.get("draft_year") == year]
        train = [r for r in rows if r.get("draft_year") != year]
        if test and train:
            yield year, train, test
