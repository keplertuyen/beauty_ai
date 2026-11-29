---
doc: state-snapshot
title: State Snapshot — CHANGE-ANALYZER-SAFETY-UX
date: 2026-11-29
change_id: CHANGE-ANALYZER-SAFETY-UX
branch: change/change-analyzer-safety-ux
status: closed
---

# State Snapshot — 2026-11-29 (`CHANGE-ANALYZER-SAFETY-UX`)

## Summary of Completed Work
- **Đợt A (Skin ID Data Safety):**
  - Made `UpdateDigitalSkinIdRequest` fields nullable and updated `SkinProfileService.UpdateSkinProfileAsync` to distinguish `null` (preserve existing) vs `[]` (explicitly clear).
  - Fixed `SkinIdQuickModal` to re-sync state from `user.skinProfile` on open/async load, preserve `primaryGoal`, and send only changed fields; conditionally mounted modal and guarded auto-open in `IngredientAnalyzer.jsx` and `ProductDetail.jsx`.
  - Added backend tests (`SkinProfileServiceTests.cs`) and frontend Vitest + RTL tests (`SkinIdQuickModal.test.jsx`, `AppContext.test.jsx`).
- **Đợt B (Unified Verdict Core & BR-SKIN-08):**
  - Recorded `BR-SKIN-08` in `docs/domain-rules.md` (Fragrance blacklist includes EU-26 fragrance allergens, excluding `Benzyl Alcohol` auto-expand and gentle botanicals).
  - Extracted lightweight `CosmeticKnowledgeBase.EvaluateSuitabilityCore` and `IsSkinProfileConfigured` shared by Catalog, Similar, PDP, and Analyzer; added failing-first reproduction and parity tests (`VerdictParityTests.cs`).
  - Removed frontend verdict overrides in `normalizeAnalysisResults`, removed `'Sensitive'` fallback, and added short informational verdict disclaimer.
- **Đợt C (Flow, Content, UI Polish & Legal Footer):**
  - Switched PDP "Deep Formula Analysis" button to same-tab `ArrowRight` with clean `?product_id=` URL, auto-run analysis when Skin ID is configured, and `← Back to product` link.
  - Deduplicated allergy warnings, hid `Recommended for` on `Avoid`, split `hasFragrance`/`hasDryingAlcohol`, added EU-26 allergen match explanations, moved Safe-for-My-Skin CTA into Verdict card on `Avoid`, and preserved common + INCI ingredient naming.
  - Applied PDP CSS tag/badge fixes, Modal placeholder/active-state fixes, Analyzer icon/accessibility/sample-confirm/legend/toggle fixes, updated Footer with real contacts (`0326 073 135`, `uyenhdt2712@gmail.com`), and added static English `/privacy` and `/terms` pages.

## Verification
- `dotnet test tests/BeautyAI.UnitTests/BeautyAI.UnitTests.csproj`: **87 / 87 passed**
- `npm --prefix src/frontend run test:unit`: **6 / 6 passed**
- `npm --prefix src/frontend run build`: **0 errors**
- Live browser verification completed on `http://localhost:5174` + `http://localhost:5002`.
