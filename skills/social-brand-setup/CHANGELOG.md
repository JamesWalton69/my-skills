# Changelog

## 4.1.0
- Promoted Hark Pro and object storage to self-contained standalone skills, while retaining identical bundled modules for parent-only installation.
- Integrated calls reuse Gmail, browser context, approved scope, brand folder, state and lock; no duplicate intake, cache reset or execution.
- Standalone calls do only the requested service, with private documentation and resumable service state. Added repository installation guidance and module-parity test.

## 4.0.0
- Global, host-independent skill invocation; prefer the agent's integrated browser, with authorized local browser fallback and no mandatory browser MCP or Brave.
- Consolidated intake and master approval; execute the complete authorized run without unnecessary reprompts or artificial phase stops.
- Object storage and Hark Pro both default to Yes, subject to explicit scoped authorization.
- Fresh brand-specific browser context and all-site cache cleanup at new-run start; preserve active sessions during the run and unrelated profiles. Use normal built-in privacy protections, not anti-detection techniques.
- Updated browser metadata, compatibility and acceptance tests.

## 3.0.0
- Added independent intake choices for object storage (default Yes) and Hark Pro (default No), requiring explicit authorization before setup.
- Added provider-neutral, private-by-default object storage provisioning and official Hark account setup modules.
- Extended brand README, optional service notes, report, resumable state, validators and acceptance tests; retained existing brand creation scope and v2 state compatibility.

## 2.0.0
- Creation-only scope for YouTube, Instagram, Threads and Buffer; maximum authorized autonomy.
- Exhaustive Shorts/Reels opportunity research, scored evidence, competition and feasibility checks.
- Gmail-first Brave profile discovery and independent email/password registration when supported.
- Flexible image generation and legacy design fallback, editable profile copy.
- Obsidian-compatible brand isolation; generated passwords and API keys in private brand README, not Windows Credential Manager or global files.
- Modular references, templates, schema, helper validators and acceptance tests.
- Consistent approval, verification, security handoff and resumable state rules.
