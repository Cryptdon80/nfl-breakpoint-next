"""Synthetic test only. No Kaggle data. Run: python3 notebook/test_engine.py"""
import math
import sys
sys.path.insert(0, "notebook")
from breakpoint_engine import analyze_trace, quality_gate, assert_columns, leave_one_class_out

# Fictional route: run upfield, brake, cut 70 degrees, burst out.
frames, x, y = [], 0.0, 0.0
for i in range(41):
    u = i / 40
    dip = math.exp(-(((u - 0.5) / (0.13 if u < 0.5 else 0.12)) ** 2)) * 0.17
    speed = 9.4 * (0.82 + u * 0.72 if u < 0.25 else 1) * (1 - dip)
    heading = math.pi / 2 if u < 0.5 else math.pi / 2 - math.radians(70) * min(1, (u - 0.5) / 0.08)
    if i:
        x += math.cos(heading) * speed * 0.1
        y += math.sin(heading) * speed * 0.1
    frames.append({"t": round(i * 0.1, 1), "x": round(x, 3), "y": round(y, 3)})

r = analyze_trace(frames)
assert r["ok"], r
assert r["entry_speed"] > r["min_speed"] < r["exit_speed"], r
assert 70 <= r["retention"] <= 95, r
assert r["peak_decel"] < 0 < r["peak_accel"], r
assert r["ghost_gap"] > 0, r
assert not analyze_trace(frames[:10])["ok"]
bad = [dict(f) for f in frames]; bad[20]["x"] += 30
assert not quality_gate(bad)[0]
try:
    assert_columns(["a"], ["x"], "demo")
    raise SystemExit("assert_columns should have stopped")
except SystemExit as e:
    assert "missing" in str(e)
folds = list(leave_one_class_out([{"draft_year": y} for y in (2023, 2024, 2025)]))
assert len(folds) == 3 and all(len(t) == 1 and len(tr) == 2 for _, tr, t in folds)
print("breakpoint_engine synthetic tests pass:", r)
