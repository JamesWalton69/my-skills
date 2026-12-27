"""Compute transparent niche scores; no inferred or missing observations."""
import json
import math
import sys

WEIGHTS = dict(demand=20, low_saturation=20, shorts=15, sustainability=10,
               momentum=10, ai_feasibility=10, monetization=5, engagement=5, policy=5)
REQUIRED = {"demand", "low_saturation", "shorts", "policy"}

def score_niche(scores, disqualified=False):
    if set(scores) != set(WEIGHTS):
        raise ValueError("Expected exactly the documented scoring dimensions")
    known = {}
    for key, value in scores.items():
        if value is None:
            continue
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not 0 <= value <= 100:
            raise ValueError("Scores must be finite numbers 0–100 or null")
        known[key] = value
    coverage = sum(WEIGHTS[k] for k in known)
    total = sum(WEIGHTS[k] * v for k, v in known.items())
    return {"coverage_percent": coverage,
            "score": round(total / 100, 2) if coverage == 100 else None,
            "provisional_score": round(total / coverage, 2) if coverage and coverage < 100 else None,
            "required_dimensions_present": REQUIRED <= known.keys(),
            "recommendation_eligible": not disqualified and coverage == 100 and REQUIRED <= known.keys()}

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        item = json.load(f)
    print(json.dumps(score_niche(item["scores"], item.get("disqualified", False)), indent=2))
