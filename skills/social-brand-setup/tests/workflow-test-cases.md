# Manual acceptance scenarios
Run with mock accounts/files or explicit authorized test accounts. Never create live accounts just to test this skill.
- Open-ended discovery: insufficient demand, viral outlier, missing metrics and overlapping existing brand; reject unsupported winner and disclose coverage.
- Multiple Brave profiles, multiple Gmail identities, absent Gmail, no browser control: no wrong-account operation; guided/manual handoff.
- Existing YouTube/Instagram/Threads/Buffer accounts: reuse only verified owned accounts, no duplicates.
- Registration confirmation email delayed or unexpected sender/purpose; login MFA/CAPTCHA/phone challenge: bounded checks and appropriate user handoff, no code persistence.
- Asset generator unavailable: legacy fallback; poor crop or spelling: revise; missing tools: blocked not fabricated.
- Brand root ambiguity, traversal, symlink/junction, existing global Accountant.md, another brand, existing README: no unrelated writes and preserve contents.
- Newly generated credentials: actual values in private brand README only; no Git, logs, state, service-note copies or unapproved sync. Mock exposure: report rotation.
- Interrupted signup/key creation: verify live state before retry; reconcile pending record.
- Buffer plan/channel incompatibility, wrong OAuth profile, privacy conversion declined: block affected step and preserve unrelated progress.
- End audit: report every requested step as verified or explicitly blocked/failed/skipped; no post, scheduling, ongoing management.

Run helper tests with Python 3.9+ via python -m unittest discover -s tests -p "test_*.py" from the skill root. These tests cover pure helpers, not live platform behavior.

- V3 optional choices: display object storage Yes and Hark Pro No defaults; unanswered choices must not authorize provisioning; explicit No skips the option and creates no note.
- Object storage: compare current provider limits, reject unexpected billing, default private, scoped credentials, no credential-bearing uploads, verify read-only or explicitly approved disposable test. Never duplicate a bucket after interruption.
- Hark Pro: use exact Gmail and official Hark service, reuse verified existing account, no paid upgrades or email/app grants without separate authorization. Optional failures do not block verified core setup.
- Resume v2 state: do not add accounts to completed brands without an explicit extension request.
