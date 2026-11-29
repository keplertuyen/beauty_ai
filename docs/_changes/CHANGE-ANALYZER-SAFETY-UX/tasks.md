---
doc: change-tasks
change_id: CHANGE-ANALYZER-SAFETY-UX
status: in-progress
---

# Tasks — CHANGE-ANALYZER-SAFETY-UX

## Đợt A — Skin ID Data Safety (`SkinIdQuickModal` + `PUT /skin-profile`)
- [x] Make `UpdateDigitalSkinIdRequest` fields nullable and preserve existing values in `SkinProfileService.UpdateSkinProfileAsync` when `null` (`[]` explicitly clears).
- [x] Add xUnit tests in `tests/BeautyAI.UnitTests/SkinProfileServiceTests.cs`.
- [x] Sync `SkinIdQuickModal` state from `user.skinProfile` on open/async load, stop overwriting `primaryGoal`, and send only changed fields.
- [x] Conditionally mount `SkinIdQuickModal` in `IngredientAnalyzer.jsx` and `ProductDetail.jsx` and guard auto-open until `user.skinProfile` is loaded.
- [x] Approve `package.json` diff for Vitest + React Testing Library and add unit tests for `SkinIdQuickModal` and `AppContext`.
- [x] Commit Đợt A in `change/change-analyzer-safety-ux` worktree.

## Đợt B — Unified Verdict Engine (Wait for release ProductService cache commit)
- [x] Write failing reproduction test (product 41 + `"Fragrance"` blacklist) and document root cause for literal `fragrance/parfum`.
- [x] Extract shared core verdict evaluator used by catalog/similar/PDP/Analyzer (without running full `AnalyzeFormula` per catalog item).
- [x] Add parity test: `GET /products/{id}` verdict == `POST /tools/analyze-inci` verdict for same `(product, user)`.
- [x] Remove frontend verdict override in `normalizeAnalysisResults`, remove `'Sensitive'` fallback (`IngredientAnalyzer.jsx:391`), add short verdict disclaimer.

## Đợt C — Flow, Content, UI & Footer
- [ ] Support `?product_id=` + auto-run when Skin ID is configured + `← Back to product` link; switch PDP button icon to `ArrowRight`.
- [ ] Deduplicate allergy warnings, hide `Recommended for` on `Avoid`, split `hasFragrance`/`hasDryingAlcohol`, explain allergen match, move Safe-for-My-Skin CTA into verdict card on `Avoid`.
- [ ] Standardize ingredient display names (preserve common + INCI).
- [ ] UI fixes (PDP tags/badges/right-edge artifact, Modal placeholder/styles, Analyzer emoji/aria-label/confirm sample/legend/toggle, Footer + Privacy & Terms pages).
- [ ] Record Fragrance/EU-26 decision in `docs/domain-rules.md`.
