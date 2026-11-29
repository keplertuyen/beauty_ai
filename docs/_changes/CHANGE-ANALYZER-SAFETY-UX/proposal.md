---
doc: change-proposal
change_id: CHANGE-ANALYZER-SAFETY-UX
title: Ingredient Analyzer & Skin ID Safety, Verdict Parity, and UX Improvements
status: in-progress
owner: tech-lead
created: 2026-11-29
---

# Proposal — CHANGE-ANALYZER-SAFETY-UX

## Problem Statement
End-to-end review of the PDP → Skin ID Modal → Ingredient Analyzer flow identified two data-safety / clinical-consistency defects and multiple UX/UI issues:
1. **SkinIdQuickModal data loss risk (Đợt A):** Modal stays mounted with stale initial `useState` before `user.skinProfile` loads, hardcodes `primaryGoal: 'Personalized Formula Match'`, and `PUT /api/v1/skin-profile` overwrites omitted/null fields and deletes existing allergies when `allergyNames: []` is sent.
2. **PDP vs Analyzer verdict contradiction (Đợt B):** `ProductService` (`SuitabilityScoreCalculator`) and `ToolsService` (`CosmeticKnowledgeBase.AnalyzeFormula`) + frontend `normalizeAnalysisResults` run separate verdict engines.
3. **Flow & UI polish (Đợt C):** Auto-run analysis from PDP via `?product_id=`, deduplicate allergy warnings, fix verdict card contradictions, preserve INCI + common names, UI details, and Footer + Privacy/Terms pages.

## Execution Batches
- **Đợt A (Current):** Safe `PUT /api/v1/skin-profile` partial updates (`null` = preserve, `[]` = explicitly clear), `SkinIdQuickModal` state sync & minimal-diff payload, conditional mount + auto-open guard, backend xUnit tests, and frontend Vitest + RTL tests (after `package.json` diff approval).
- **Đợt B (Blocked until release branch ProductService cache step is committed):** Reproducing failing test for product 41 + `"Fragrance"` blacklist, shared core verdict engine across catalog/similar/PDP/Analyzer, parity tests, removal of frontend `normalizeAnalysisResults` verdict overrides, removal of `'Sensitive'` fallback, and short verdict disclaimer.
- **Đợt C:** Flow & content improvements (#3–#10), UI details, Footer cleanup (real contact: phone `0326073135`, email `uyenhdt2712@gmail.com`; hide placeholder address & generic social links) + static English Privacy & Terms pages, and `docs/domain-rules.md` (`BR-SKIN-08`, confirmed 2026-11-29).
