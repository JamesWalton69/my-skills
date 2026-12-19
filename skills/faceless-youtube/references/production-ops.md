# Production ops — SOP, staffing, costs, scaling

Every figure here is labelled. `operator` = self-reported by a working creator/studio; `rec` = recommended shape. None of
it is audited unit economics, and all of it is a starting point you should replace with your own numbers after ten videos.

## 1. A piece: the SOP

Seven gates. Nothing moves to the next gate until the previous one is signed off, and the whole thing must fit on one page
so a second person can run it.

1. **Idea brief** — audience, one-sentence promise, search/browse hypothesis, distinct angle, source availability,
   provisional title + thumbnail.
2. **Research packet** — claim/source ledger (every factual claim mapped to a source URL), rights/assets list, uncertainty
   flags, story outline.
3. **Script gate** — approve the opening and narrative logic *before* anyone edits. Identify each payoff and its supporting
   visual. This is the cheapest place to kill a bad video.
4. **Production packet** — locked narration, pronunciation notes, shot list, asset IDs, explicit revision instructions.
5. **Assembly** — reusable graphics/project templates; original topic-specific evidence and visuals.
6. **QA** — factual accuracy, rights, pronunciation, audio, mobile readability, packaging match, export check.
7. **Learning loop** — record early performance (72 h) and stabilised performance (28 d); turn specific retention dips and
   packaging results into the next brief.

**Batching boundary:** standardise *handoffs and assets*, never the substance of each episode. That single rule is what
keeps you clear of the mass-production test.

**Weekly rhythm for 5 videos/week (rec):** batch research and briefs; batch voice sessions; batch graphics and thumbnail
concepts; **stagger** scripting and editing so one late script cannot stop all releases. Keep the publishing queue separate
from that day's production.

## 2. Staffing

| Size | Shape | Reality check |
|---|---|---|
| 1 | Everything. Batch similar tasks. | Daily premium documentary is not a credible solo plan. Pick scope that leaves room for research and revision. |
| 2–3 | Founder/editorial lead · researcher-writer · editor/motion generalist (voice + thumbnails freelance) | The founder keeps idea selection and the opening. |
| 4–5 | Producer/strategist · researcher-writer · voice/audio · editor · packaging designer | A "cell": one channel, ~1 video/day (rec structure). |
| 40–100 | Premium studio | Fern: ~100 people across channels and podcast; Kurzgesagt: ~70 team, 1,200+ production hours/video |

**Delegation order (Jake Tran, operator):** hand off easier production first; keep idea selection, outline/script review,
your own voiceover, final-edit review and packaging approval longest. Morris (operator) runs ~400 videos/month through a
manager layer — he talks to the manager, not to every writer/editor. Judgment moves; it never disappears.

Adding a channel multiplies weak briefs and review bottlenecks exactly as easily as it multiplies winners.

## 3. Cost per video

| Case | Per-video direct cost | Notes |
|---|---|---|
| Outsourced, low-cost format (Noah Morris, operator, 2026-02) | **$90–105** | $20 voiceover + $30 script + $30–40 editing + $10–15 thumbnail; excludes management/overhead |
| Solo editor hire (Freddy Henle, documented experiment, 2024) | **$60** editing | His first 21-min video took ~21 hours himself; $60 is editing spend, not all-in cost |
| AI-heavy high-volume (Adavia Davis, Fortune 2025-12) | as low as **$60** | Network overhead ~$6,500/month; hours-long videos, not comparable to an 8–15 min documentary |
| Full-code in-house (`faceless-shorts`) | ~$0 cash | Costs your hours: script, shot list, QA, render. Compute only. |

## 4. Revenue maths

`SKILL/scripts/views_for_revenue.py` does this properly. The shape:

- revenue = views ÷ 1,000 × RPM
- profit = revenue − (videos/month × cost per video) − overhead
- for a target profit, revenue needed = target + costs, then views = revenue ÷ RPM × 1,000

**Worked example (rec assumptions, not a forecast):** 30 videos/month × $100 = $3,000 direct cost. $1,000 left before tax and
founder pay needs $4,000 revenue ≈ **1.74M monthly long-form views at $2.30 RPM**, not 435k. Catalogue views count — revenue
need not come only from this month's releases.

**Reality gap:** ad revenue does not start at launch. Current standard route is 1,000 subs + 4,000 hours/12 mo **or** 10M
Shorts views/90 d, then review. Budget the unmonetised learning period.

## 5. Scaling without dying

Order of operations, cheapest proven increment first:

1. **Prove one format** — 10 episodes, stable retention curve, known cost per video, no policy warnings.
2. **Write the SOP** — a stranger reproduces episode 11 from the brief alone.
3. **Add a cell** — new writer/editor pair on the same channel, not a new channel.
4. **Add a language as an audio track** — measure the watch-time share before committing.
5. **Only then a second channel** — ideally reusing the visual library or research system.
6. **Then a manager layer** — when coordination, not production, is the bottleneck.

## 6. Failure modes (evidence-backed, priority order)

There is no public cohort study ranking first-year failure causes; this is a risk priority, not a statistical league table.

1. **Interchangeable / mass-produced / insufficiently transformed content.** The dominant policy risk, and it is a
   *channel-wide* judgment.
2. **Packaging promises what the opening does not deliver.** High CTR plus early abandonment. Read the retention curve at
   the hook, not the CTR.
3. **Running out of money before learning the format.** Research, scripting, revisions and an unmonetised period are real
   costs (Henle: 21 hours for one video).
4. **Scaling before an editorial/QA system exists.** More channels multiply bad briefs.
5. **Choosing a market on population or headline RPM.** Big views, small income.
6. **Mistaking a trend windfall for durable demand.** Revenue swings with trends and seasons; evergreen is the baseline.
7. **Optimising the wrong metric.** Public Shorts starts ≠ engaged views; a rewatch spike ≠ satisfaction; CTR without
   traffic-source context ≠ packaging quality.

## 7. Weekly operating dashboard (rec)

Track these seven, weekly, nothing else:

| Metric | Why | Healthy direction |
|---|---|---|
| Videos shipped vs planned | The only input you fully control | On plan |
| Cost per finished video | Determines how long you can learn | Stable or falling |
| Shorts stayed-to-watch (first 2 s) | The hook, on the surface that shows it | Rising |
| Long-form 30 s retention | Packaging match | ≥ channel baseline |
| Engaged views (not public views) | The only monetisable number | Rising |
| Revenue per 1,000 engaged Shorts views / long-form RPM | Is the audience in a paying market | Compare to `monetization-2026.md` |
| Policy events (claims, warnings, rejections) | Early warning of the one thing that ends channels | Zero |
