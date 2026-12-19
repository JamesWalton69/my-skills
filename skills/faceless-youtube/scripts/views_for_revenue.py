#!/usr/bin/env python3
"""Revenue / views / cost maths for a faceless channel. No deps, no network."""
import argparse
import sys

# RPM = creator revenue per 1,000 views, after YouTube's share.
# Shorts: AIR partner-network country averages, page updated 2026-11-11.
# Long-form: AIR sample medians, 300 channels / 3,595 channel-months, May 2025-May 2026.
# Estimates, not official YouTube data. Re-verify before acting.
RPM = {
    "shorts:us": 0.328,
    "shorts:uk": 0.166,
    "shorts:br": 0.045,
    "shorts:mx": 0.040,
    "shorts:id": 0.012,
    "shorts:in": 0.008,
    "long:education": 10.22,
    "long:transport": 5.69,
    "long:lifestyle": 2.98,
    "long:news": 2.60,
    "long:entertainment": 2.43,
    "long:tech": 2.33,
    "long:finance": 2.01,
    "long:gaming": 2.05,
    "long:health": 1.23,
    "long:kids": 0.33,
    "long:median": 2.30,
}


def revenue(views, rpm):
    return views / 1000.0 * rpm


def views_for(target, rpm):
    return target / rpm * 1000.0


def views_for_profit(profit, rpm, videos=0, cost_per_video=0.0, overhead=0.0):
    """Views needed so that revenue - costs == profit. Needs revenue > 0."""
    need = profit + videos * cost_per_video + overhead
    if need <= 0:
        raise ValueError("target profit+costs must be positive")
    return views_for(need, rpm)


def monthly_profit(views, rpm, videos=0, cost_per_video=0.0, overhead=0.0):
    return revenue(views, rpm) - videos * cost_per_video - overhead


def _selftest():
    assert abs(revenue(1_000_000, 0.328) - 328.0) < 1e-9
    assert abs(views_for(1000, 0.328) - 3_048_780.487804878) < 1e-3
    assert abs(views_for(1000, 0.008) - 125_000_000) < 1e-6
    # worked example from production-ops.md: 30 videos * $100, $1,000 profit, $2.30 RPM
    v = views_for_profit(1000, 2.30, videos=30, cost_per_video=100)
    assert abs(v - 4_000 / 2.30 * 1000) < 1e-6 and 1_730_000 < v < 1_750_000, v
    assert abs(monthly_profit(v, 2.30, 30, 100) - 1000) < 1e-6
    # zero-views sanity
    assert monthly_profit(0, 2.30, 30, 100) == -3000
    try:
        views_for_profit(-5000, 2.30, videos=30, cost_per_video=100)
    except ValueError:
        pass
    else:
        raise AssertionError("expected ValueError when target is fully covered by nothing")
    print("selftest ok")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--rpm", help="rpm key, e.g. shorts:us or long:education, or a number")
    p.add_argument("--views", type=float, help="monthly views")
    p.add_argument("--target", type=float, help="revenue target in USD")
    p.add_argument("--profit", type=float, help="profit target in USD (uses --videos/--cost/--overhead)")
    p.add_argument("--videos", type=float, default=0, help="videos per month")
    p.add_argument("--cost", type=float, default=0.0, help="direct cost per video, USD")
    p.add_argument("--overhead", type=float, default=0.0, help="monthly overhead, USD")
    p.add_argument("--table", action="store_true", help="print all RPM keys")
    p.add_argument("--self-test", action="store_true")
    a = p.parse_args()

    if a.self_test:
        return _selftest()

    if a.table:
        for k, v in sorted(RPM.items()):
            print(f"{k:22s} ${v:6.3f}    {views_for(1000, v):>14,.0f} views per $1,000")
        return

    if not a.rpm:
        p.error("--rpm is required (or use --table / --self-test)")
    try:
        rpm = RPM[a.rpm] if a.rpm in RPM else float(a.rpm)
    except ValueError:
        p.error(f"unknown rpm {a.rpm!r}; try --table")

    if a.views is not None:
        print(f"revenue for {a.views:,.0f} views at ${rpm:.3f} RPM: ${revenue(a.views, rpm):,.2f}")
    if a.profit is not None:
        v = views_for_profit(a.profit, rpm, a.videos, a.cost, a.overhead)
        print(f"views needed for ${a.profit:,.0f} profit: {v:,.0f}")
    elif a.target is not None:
        print(f"views needed for ${a.target:,.0f} revenue: {views_for(a.target, rpm):,.0f}")
    if a.videos:
        cost = a.videos * a.cost + a.overhead
        print(f"monthly cost: ${cost:,.2f} ({a.videos:g} videos x ${a.cost:g})")


if __name__ == "__main__":
    sys.exit(main())
