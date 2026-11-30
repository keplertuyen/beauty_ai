---
change_id: CHANGE-ROUTINES-LAYOUT-UX
title: Fix /routines (RoutineView) Layout, Color Token Consistency, Grounded Copy & Responsive UX
status: in_progress
branch: change/routines-layout-ux
scope: frontend-only (backend RoutineService read-only investigation reported separately)
created: 2026-11-30
---

# CHANGE-ROUTINES-LAYOUT-UX — Proposal & Acceptance Criteria

## 1. Problem Statement
Production inspection of `/routines` (`RoutineView.jsx` / `RoutineView.css`) revealed:
- **Layout blowout:** `.routine-columns-grid` uses `1fr 1fr` without `minmax(0, 1fr)` and `.step-content` lacks `min-width: 0`, causing `white-space: nowrap` product titles to expand the PM column (~57/43 asymmetry) and overflow the container.
- **Misaligned widths:** Filter card (`max-width: 820px` inside `.routine-hero`), safety banner (`1200px`), and Navbar (`1280px`) have three inconsistent widths; filter wraps prematurely; AM/PM headers have uneven heights and wrapping step counts.
- **Off-brand colors & inline styles:** PM routine uses hardcoded indigo (`#4338CA`, `#EEF2FF`, `#6366F1`, `#3730A3`, `#4F46E5`) inconsistent with the warm organic brand palette; banner and headers rely on inline styles instead of CSS tokens.
- **Unsubstantiated claims & guest copy:** Hero hardcodes "Clinically screened for 0 active ingredient conflicts" and "from your Digital Skin ID" even for unauthenticated guests; banner hardcodes "(Retinoids at night, Vitamin C in morning)" and "scientifically" regardless of generated steps; duplicate AM/PM products are not marked clearly.
- **Responsive gaps:** Only a single `860px` breakpoint exists; lacks `1024px` and `600px` rules for tablet/mobile (375px horizontal overflow risk).

## 2. Scope
- **In scope (Frontend only):**
  - `src/frontend/src/pages/RoutineView.jsx`
  - `src/frontend/src/pages/RoutineView.css`
  - `src/frontend/src/context/translations.js`
  - `src/frontend/src/index.css` (add `--success` / `--success-soft` / `--success-border` / `--success-dark` tokens)
  - `src/frontend/src/components/Navbar.css` (optional subtle opacity polish, reported separately)
- **Out of scope:** Backend `RoutineService.cs` / `RoutinesController.cs` (read-only audit & recommendation only; no backend edits in this change).

## 3. Acceptance Criteria
- [ ] **AC-1 (Layout):** AM/PM columns are strictly equal (`repeat(2, minmax(0, 1fr))`) with zero overflow; filter card, safety banner, and grid share the exact `1280px` container width matching Navbar; filter sits on 1 row at `≥1024px`; banner is 2-column horizontally aligned at `≥1024px`; AM/PM headers share equal `min-height` and `white-space: nowrap` step count; `Step N` pill has fixed `min-width`; `step-timing-badge` removed; per-item add button uses `Plus` + `Add` with `aria-label` & `title`.
- [ ] **AC-2 (Colors & Tokens):** Zero `#4338CA`/`#EEF2FF` indigo colors; zero inline styles on banner/headers; all colors use brand & `--success*` CSS tokens.
- [ ] **AC-3 (Copy & Guest UX):** All visible copy via `t()` in English (0 missing keys in `translations.en`); zero "Clinically"/"scientifically"/hardcoded "(Retinoids...)" copy; dynamic hero subtitle for signed-in Skin ID vs guest; guest sign-in prompt; `routine_disclaimer` below banner; duplicate AM/PM products badged `"Used AM & PM"` + `"Total counts each product once"`.
- [ ] **AC-4 (Responsive):** Clean breakpoints at `≤1024px`, `≤860px`, and `≤600px`; zero horizontal overflow at `375px`.
- [ ] **AC-5 (Verification):** `npm run build`, `npm test`, and missing `t()` key scanner pass before every commit.
