# Changelog

All notable changes to `kinetic-modern-web` are documented in this file.

## [1.3.0] - 2026-11-30

### Added
- **Data-Driven Self-Evolution Engine (`evolution/` + `scripts/evolve-skill.mjs`)**:
  - `evolution/rules-registry.json`: Declarative rule registry dynamically loaded by `scripts/audit-ui.mjs` (seeded with 3 evolved rules: `KMW-VIEWPORT-001` `100vh` -> `100dvh`, `KMW-A11Y-002` `:focus { outline: none }`, `KMW-PERF-001` `transition: all`, bringing total active checks to 14).
  - `evolution/pitfalls-ledger.jsonl` & `evolution/upstream-state.json`: Anonymized pitfall telemetry ledger and pinned upstream Baseline tracker.
  - `evolution/fixtures/`: Golden positive (`clean-pass.html`) and negative (`anti-patterns-fail.html`) regression fixtures.
  - `scripts/evolve-skill.mjs`: CLI supporting `test` (regression suite), `report` (evolution health summary), `check-upstream` (npm drift detection), and `promote` (validate regex, register new rule, update ledger, and auto-run regression suite).
- **Automated CI & Weekly Drift Check (`.github/workflows/ci-and-evolution.yml`)**: Runs golden regression tests and strict self-audit on every push/PR, plus a weekly Monday check against `modern-web-guidance@latest`.

### Changed
- Upgraded `scripts/audit-ui.mjs` to v1.3.0 with dynamic registry loading and optional `--record` ledger telemetry.
- Updated `SKILL.md`, `references/review-and-evolution-standard.md`, `preferences/aesthetic-preferences.yaml`, and `README.md` with the self-evolution workflow.

## [1.2.0] - 2026-11-30

### Added
- **Code-Level Diagnostic Engine (`scripts/audit-ui.mjs`)**: Zero-dependency Node.js static analyzer emitting `file:line` & `--json` diagnostics across 11 deterministic rules (raw `#FFF`/`#000`, invalid CSS logical properties, `max-height: 9999px` hacks, `:invalid` vs `:user-invalid`, `scrollHeight` INP thrashing, CJK IME-unsafe `Enter` handlers, `z-index: 9999+`, unguarded `animation-timeline` / Anchor Positioning, missing `prefers-reduced-motion`, UI emoji clutter) with `kmw-keep` fallback suppression and optional `--with-mwg` chaining to `modern-web-guidance legacy-scan`.
- **Review & Evolution Standard (`references/review-and-evolution-standard.md`)**: 4-stage review chain synthesizing `GoogleChrome/modern-web-guidance`, `vercel-labs/agent-skills` (`web-design-guidelines`), and `anthropics/skills` (`frontend-design`), including framework adaptation rules (React/Vue/SSR/CSS Modules) and a continuous evolution loop.
- **Bundled Antigravity Global Rule (`rules/kinetic-modern-web-design.md`)**: Auto-triggers modern kinetic design on web generation, educational explainers, visualizations, and interactive experiences while prohibiting verbatim template copying.
- **Team-Ready Repository Metadata**: Added `LICENSE` (MIT), `.gitignore`, `CHANGELOG.md`, and complete file dependency tree in `README.md`.

### Changed
- Updated `SKILL.md` with framework-safe adaptation guidelines, mandatory `audit-ui.mjs` verification step, and Modern Web Guidance attribution disclosure.
- Updated `scripts/localize-and-install.ps1` and `scripts/localize-and-install.sh` to also deploy `rules/kinetic-modern-web-design.md` into `~/.gemini/config/rules/` for 1-command team onboarding.

## [1.1.0] - 2026-11-26

### Added
- Localized all core documentation, references, preferences, Cursor adapter, and demo copy into Chinese.
- Added cross-platform CLI wrappers (`scripts/mwg.ps1`, `scripts/mwg.sh`) backed by a shared machine cache (`%LOCALAPPDATA%\modern-web-guidance` / `~/.cache/modern-web-guidance`) to keep the skill folder lightweight.
- Added `.bento-subgrid`, `.scrolly-split`, `.editorial-rail`, `--s-highlight-inset`, Windows CJK font fallbacks, and WCAG contrast floors (`>= 4.5:1` / `>= 3:1`).

### Fixed
- Fixed `margin-block-top` invalid CSS property, unguarded `.scroll-bar` rendering, `details::details-content` animation, and light-theme chroma slider synchronization in `assets/starter-bento-demo.html`.
- Fixed Antigravity global discovery target (`~/.gemini/config/skills/`) and self-copy deletion guard in install scripts.
