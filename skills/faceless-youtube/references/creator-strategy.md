---
name: faceless-creator
description: Run a faceless YouTube channel as a business, with the 2026 rules built in. Covers worldwide market and language choice (Hindi, Indonesian, Portuguese, Arabic, Spanish vs English), niche selection, titles and thumbnails, hook and retention structure for Shorts and long-form, production SOPs and per-video costs, monetisation (YPP thresholds now and from Feb 2027, inauthentic/AI-slop and reused-content policy, AI disclosure, appeals), Shorts and long-form RPM by country and niche, copyright and Content ID, and multi-channel scaling. Use when planning, auditing or scaling a faceless channel, choosing a market or niche, writing hooks or packaging, deciding if AI production is monetisable, working out views needed for a revenue target, or diagnosing why a channel was demonetised or is dying. Pairs with faceless-shorts for the actual video production.
---

# Faceless Creator

The business and craft layer for a faceless channel. `faceless-shorts` makes the video; this decides **what** to make,
**for whom**, **how it gets packaged**, and **whether it survives review**.

Everything here is dated **2026-11-25** with a source. Numbers go stale, policies change, and several figures are
third-party or creator-reported rather than official. **Re-verify any figure before you put it in a plan you act on**
(`web_fetch_exa` on the source URL; `web_search_exa` for anything newer). Never present an estimate as a fact.

## The one distinction that decides everything

> Not "face vs no face". **An editorial product vs interchangeable inventory.**

YouTube's policy tests originality, not anonymity, and not AI. Faceless + synthetic voice + AI visuals is monetisable.
A template catalogue with the same storyline, the same beats and no original contribution is not, and that is what
gets channels suspended in year one. Every rule below follows from this.

## Order of operations

Do not skip ahead. Each step has one hard constraint that kills the channel if ignored.

| # | Step | Hard constraint | Read |
|---|---|---|---|
| 1 | **Market** — language + audience country | Never pick on population or headline RPM. Revenue = audience country, not your country. | `references/markets.md` |
| 2 | **Niche + format** — one promise, repeatable | The niche must supply endless *different* episodes. Sameness is the policy risk, not the format. | `references/markets.md` |
| 3 | **Packaging first** — title + thumbnail before the video | If you cannot state the promise in one title and one image, fix the angle, don't shoot. | `references/craft.md` |
| 4 | **Script + hook** | First 2 s (Shorts) / 30 s (long-form) pays off the thumbnail. A high CTR with early abandonment is worse than a low CTR. | `references/craft.md` |
| 5 | **Produce** — see `faceless-shorts` | Cost per finished video must be known before volume. | `references/production-ops.md` |
| 6 | **Publish + disclose** | AI disclosure where required; music cleared; nothing claimed on a Short over 1 minute. | `references/monetization-2026.md` |
| 7 | **Monetise + scale** | Reach the threshold, then add cells/languages — never before the first format is proven. | `references/monetization-2026.md`, `references/production-ops.md` |

Math for step 1 and 7: `SKILL/scripts/views_for_revenue.py`.

## Ten hard rules

1. **A shared look is fine; interchangeable episodes are not.** Recurring intro, character, series and template are all
   allowed. What fails is "materially varied" not being true: same storyline, same outcome, no added insight.
2. **Reused content needs a *meaningful difference*, not permission.** A license clears copyright and does nothing for YPP
   originality. Three separate tests: licence, copyright enforcement, YPP review.
3. **AI disclosure is separate from monetisability.** Required for realistic synthetic speech of real people, altered real
   places/events, realistic scenes that never happened, and AI music as the main focus. Not required for fantastical
   animation, scripts, titles, captions, or cloning your own voice. Disclosure does not reduce reach; omitting it can
   suspend YPP.
4. **Shorts over 1 minute with any active claim are blocked worldwide.** No monetisation until resolved. Use the in-product
   Shorts music tools, or cleared library tracks, and size tracks to the displayed limit (most songs ≤ 90 s, some 60 or 30).
5. **Public Shorts views are not money.** Since 2025-03-31 the public counter includes starts and replays; revenue and
   eligibility use *engaged* views. Never compute earnings from the public number.
6. **Never budget on CPM.** RPM is post-revenue-share creator revenue. CPM tables quoted as RPM overstate Shorts by an
   order of magnitude and mislead niche choice.
7. **Pick the market by revenue per production hour**, not views. India Shorts RPM needs ~41× the US engaged views for the
   same ad money.
8. **Localise as audio-on-one-channel before launching a second channel.** A standalone localized channel can fail while the
   same language as an added audio track works (documented Portuguese case).
9. **Volume multiplies weak briefs.** Document the brief → research → script gate → assembly → QA handoff before adding
   people or channels. Judgment moves; it does not disappear.
10. **Show your work in an appeal.** Video appeal: new unlisted upload under 5 minutes, channel URL in the first 30 s,
    demonstrate research/scripting/narration/editing. Do not delete videos first. 7 days pre-suspension, 21 days after.

## Fast reference (verify before use)

**YPP ad + Premium revenue share**

| | Subscribers | Long-form hours | Shorts views | Effective |
|---|---|---|---|---|
| Current | 1,000 | 4,000 / 12 mo | 10M / 90 d | now |
| New applicants | 1,000 | 8,000 / 365 d | 20M / 90 d | 2027-02-01 |
| Expanded YPP (fan funding only) | 500 | 3,000 / 365 d | 3M / 90 d | + 3 valid uploads / 90 d |

**Approx. monthly views for $1,000 of ad revenue**

| Format / audience | RPM (USD) | Views needed |
|---|---|---|
| Shorts, US | 0.328 | 3.05M |
| Shorts, UK | 0.166 | 6.0M |
| Shorts, Brazil | 0.045 | 22.2M |
| Shorts, Indonesia | 0.012 | 83.3M |
| Shorts, India | 0.008 | 125M |
| Long-form, education/science median | 10.22 | ~98k |
| Long-form, all-niche median | ~2.30 | ~435k |

Shorts figures are AIR partner-network country averages (updated 2026-11-11); long-form are sample medians from 300
channels / 3,595 monetised channel-months (May 2025 – May 2026). Neither is official YouTube data, and neither is a
faceless-only or random sample.

## Auditing an existing channel

Work in this order; stop at the first real failure, because it dominates everything after it.

1. **Policy exposure** — read 3 newest + 3 most-viewed uploads and ask: could two be swapped without a viewer noticing?
   If yes, that is the problem, and no amount of packaging fixes it.
2. **Expectation match** — does the first 2 s / 30 s deliver what the thumbnail promised? Read the retention curve at that
   point, not the CTR.
3. **Unit economics** — cost per video, videos per month, RPM of the actual audience country. Use the script.
4. **Threshold path** — which YPP route is this channel actually on, and how many qualified views/hours per month does it
   add?
5. **Market fit** — is the audience where the money is, and is localisation an audio track or a channel?
6. **System** — can a second person reproduce one episode from the written brief alone? If not, volume is a trap.

## References

- `references/monetization-2026.md` — thresholds, inauthentic/reused policy, AI disclosure, appeals, RPM tables, Content ID.
- `references/craft.md` — hooks, retention structures, loops, titles/thumbnails, CTR reality, packaging by market.
- `references/markets.md` — worldwide market/language decision table, localisation architecture, niche economics.
- `references/production-ops.md` — SOP, staffing shapes, real cost data, scaling, failure modes.
- `references/case-studies.md` — 18 named channels incl. 4 documented demonetisation/termination cases, with dates and caveats.
- `scripts/views_for_revenue.py` — revenue/views/cost maths with `--self-test`.

## Never

Present a creator-reported or partner-network figure as official YouTube data · quote a policy from memory instead of the
live page · recommend a market on population or CPM · recommend volume before the brief and QA system exists · plan a
channel whose episodes would be interchangeable.
