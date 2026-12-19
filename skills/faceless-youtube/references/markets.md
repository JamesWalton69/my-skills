# Markets, languages and niches — worldwide

## 1. The decision model

**Expected contribution per production hour = (expected monetised views × RPM ÷ 1,000 − variable cost) ÷ production hours.**

For a new channel the inputs are guesses. Run three scenarios (pessimistic / base / optimistic) instead of one viral
forecast. Evaluate four things:

- **Demand** — are viewers *repeatedly* watching this exact type of explanation or story, not just searching a broad term?
- **Supply gap** — can you offer better evidence, access, animation, narration or local relevance than what ranks now?
- **Repeatability** — is there an endless supply of worthwhile, *different* episodes?
- **Economics** — audience geography, eligibility, production difficulty, real RPM.

## 2. Why non-English can win on effort-per-view

The defensible mechanism is **reuse of expensive original work**: research, footage, diagrams and animation support
additional languages, while incremental effort is adaptation, voice and packaging. Lower competition for a specific
localised format can help; there is no dataset proving every non-English niche is easier.

| Market | What to test | Main constraint |
|---|---|---|
| **Hindi** | Localise clear, visual, broadly understandable concepts; test against existing Indian audience signals | India Shorts RPM ≈ $0.008 — needs ~125M views for $1,000 ad revenue |
| **Indonesian** | Adapt proven visual formats + local terminology rather than rebuilding production | Indonesia ≈ $0.012 Shorts RPM |
| **Portuguese (BR)** | Reuse the visual library with Brazilian adaptation where analytics support Brazil | Brazil ≈ $0.045; Brazil ≠ Portugal ad market |
| **Arabic** | Test register, narration and target-country fit with native review | Spans many countries and ad markets; no single reliable Arabic RPM |
| **Spanish** | Choose Spain vs LatAm deliberately; localise metadata and voice | Broad reach ≠ uniform purchasing power |
| **English (US/UK)** | Highest Shorts RPM ($0.33 / $0.17) and deepest long-form RPM | Most competition; highest production bar |

Source for the language opportunity list: air.io/en/audience-growth/top-languages-to-localize-your-youtube-content-in-2025
(commercial observation, not a controlled comparison).

### The counterexample that matters

AIR reports **Vania Mania Kids' standalone Portuguese channel did not work**, while Portuguese **audio added to the
established channels** produced ~5 million extra views in six months. Architecture beat language. Try audio track first;
launch a separate channel only when there is evidence it deserves one.
Source: air.io/en/creators-spotlight/47m-monthly-views-vania-mania-translation-case.

### Two traps

1. **Effort-per-view can improve while revenue-per-hour gets worse.** India needs ~41× the US engaged views for the same
   ad money.
2. **Language is not geography.** A Hindi-speaking viewer in the US is not monetised at an "India rate"; revenue follows
   the viewer's country.

## 3. Niche selection

The niche is a **promise you can keep 200 times**, not a topic you find interesting.

| Niche family | Long-form RPM (median) | Fit for faceless | Watch out |
|---|---:|---|---|
| Education & Science | 10.22 | Excellent — visual, evergreen, explainer-shaped | Highest script/research burden; wrong answers are permanent |
| Transport / engineering | 5.69 | Good | Narrow supply of stories; small sample in the data |
| Lifestyle | 2.98 | Medium | Needs a point of view or it becomes slideshow |
| News & Politics | 2.60 | Medium | Fast decay, high claim risk, small sample |
| Entertainment / stories | 2.43 | Excellent for Shorts volume | Highest mass-production risk; must vary substance |
| Gadgets & Tech | 2.33 | Medium | Needs hands-on access; footage rights |
| Business & Finance | 2.01 (n=3) | Good for documentaries | Treat the number as noise; finance claims need sources |
| Food & Cooking | 2.25 | Weak faceless (needs hands) | Recipe copying, stock-footage sameness |
| Gaming | 2.05 | Medium | Platform footage rights; trend decay |
| Health & Sport | 1.23 | Good reach, weak RPM | Medical accuracy; no gore; misinformation risk |
| Kids & Teens | 0.33 | Strong reach | COPPA/made-for-kids rules, lowest RPM |

RPM ≠ niche quality. Reach × RPM × repeatability is what pays. Health and kids channels reach enormous audiences at
RPMs that cannot fund production.

**Note:** the `faceless-shorts` styles map cleanly onto the high-RPM end — Deep Dive (science/body, education), Paper
Atlas (history, education), Night File (true crime/entertainment), Tall Tale (entertainment/story), Stick Story (survival/
lifestyle), Inside Out (science explainer). Packaging those as *education* rather than *entertainment* changes the RPM
band, and the content must actually earn that classification.

## 4. Choosing a format

A format is a **repeatable production shape with per-episode substance**. Choose by:

- **Visualisability** — can the whole story be shown, not narrated over stock footage?
- **Evidence supply** — are there documents, numbers, footage, maps or court records per episode?
- **Length fit** — is the natural length 30–60 s (Shorts) or 8–15 min (long-form, 6–30× the RPM)?
- **Localisability** — does it survive dubbing without losing the joke, idiom or logic?
- **Policy distance** — does it require other people's footage? If yes, budget for transformation, not just licence.

**Shorts vs long-form.** Shorts buy reach and subscribers cheaply at ~$0.01–0.33 RPM; long-form pays 6–30× more per view
but needs a different retention structure. The standard play: Shorts for discovery and the YPP Shorts route, long-form for
revenue, with the same editorial promise and different packaging per surface.

## 5. Launch checklist for a market decision (rec)

1. Find 5 channels already serving this audience in this format. If none exist, ask why — demand or just neglect?
2. Take 3 of their best videos: note length, beat structure, packaging style, and the comment-section complaints.
3. Estimate RPM for the **audience country** (table in `monetization-2026.md`), then run
   `SKILL/scripts/views_for_revenue.py`.
4. Decide architecture: same channel + audio track, or separate channel. Default to audio track.
5. Pick 10 episode ideas before episode 1. If you cannot find 10 that differ in substance, the format is wrong.
