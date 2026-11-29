---
doc: project-readme
title: BeautyAI — Ingredient-Aware Cosmetics E-Commerce Platform
status: stable
precedence: 6
owner: Delivery / Tech Lead
last_reviewed: 2026-11-29
---

# BeautyAI — Ingredient-Aware Cosmetics E-Commerce Platform

> **An ingredient-aware cosmetics e-commerce platform combining deterministic INCI suitability verdicts, active-ingredient conflict detection, and RAG-powered skincare guidance — engineered under an 8-stage AI-Agent Document-Driven SDLC.**

[![Quality Gate](https://github.com/keplertuyen/beauty_ai/actions/workflows/quality-gate.yml/badge.svg)](https://github.com/keplertuyen/beauty_ai/actions/workflows/quality-gate.yml)
[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)](https://react.dev/)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql)](https://www.postgresql.org/)
[![Tests](https://img.shields.io/badge/Assertions-168%2F168%20Passing-2EA043)](#6-automated-testing--performance)

**Live Storefront (Vercel):** https://beauty-ai-lyart.vercel.app  
**Live Backend API (Render):** https://beauty-ai-gm30.onrender.com  
**Repository:** https://github.com/keplertuyen/beauty_ai

---

## 1. Overview & Problem Statement

Cosmetics e-commerce shoppers routinely face severe **information asymmetry**: packaging and marketplaces display dense INCI (International Nomenclature of Cosmetic Ingredients) lists without explaining how specific formulas interact with an individual's skin type, personal allergy blacklist, or concurrent active ingredients. Meanwhile, popular consumer apps that collapse cosmetic safety into a single universal score (e.g., 0–100) contradict toxicological science, where hazard depends on concentration, exposure, and individual biology.

**BeautyAI** addresses this gap through two core engineering principles:

1. **System Invariant `INV-01` (No Universal Safety Scores):** BeautyAI strictly forbids universal numerical safety or hazard scores (`SafetyScore`, `HazardScore`, `ToxicityScore`). Instead, every formula is evaluated deterministically against the authenticated user's **Skin ID** (`skin_type`, `allergy_blacklist`, `concerns`), producing one of four personalised verdicts: `Allergy Alert`, `Caution`, `Good Match`, or `Neutral`. This invariant is enforced at compile/test time via reflection in `NoSafetyScoreAnywhereTests.cs`.
2. **Non-Diagnostic Regulatory Boundary:** Camera-based skin disease diagnosis is explicitly excluded to prevent misclassification as Software as a Medical Device (SaMD) under EU MDR 2017/745 and Vietnam Circular 06/2011/TT-BYT. All AI interactions pass through Stage 1 deterministic medical guardrails.

---

## 2. Key Features (14 Phase 1 Modules Delivered)

- **Catalogue & "Safe For My Skin" Filtering:** Browse **8,494** products backed by **1,094,197** Sephora customer reviews and **444** locally cached `800×800` WebP images. Authenticated users can toggle `?safe_for_me=true` to filter out products matching their personal allergy blacklist in real time.
- **3-Tier Personalised INCI Analysis:** Parses full INCI strings into **Key Active Ingredients**, **Supporting Functional Ingredients**, and **Personalised Watchlist & Caution Flags**, with a standalone 7-Area Cosmetic Ingredient Analyzer (`/ingredient-analyzer`).
- **30-Second Digital Skin ID (`SkinIdQuickModal`):** Guided onboarding for skin type (`Oily`, `Dry`, `Combination`, `Sensitive`, `Normal`), custom INCI allergy blacklist, and care goals, persisted to PostgreSQL (`user_skin_profiles`).
- **12-Rule Active Ingredient Conflict Engine:** Detects destabilising or irritating cosmeceutical combinations (e.g., Retinol + Benzoyl Peroxide, Retinol + AHA/BHA, Vitamin C + Copper Peptides) in both the **AM/PM Routine Builder** and the **Shopping Cart / CartDrawer**, requiring explicit acknowledgement before checkout.
- **Atomic COD Checkout (`SELECT ... FOR UPDATE`):** Prevents stock overselling under concurrent load using pessimistic row-level locking, server-side price recalculation, and transactional order creation.
- **Angela AI Skincare Consultant:** Dual-path conversational assistant combining **Dify RAG** + **Gemini 2.5 Flash** with deterministic Stage 1 medical guardrails, per-user rate limiting, and a zero-downtime rule-based fallback.
- **RBAC Admin Console (`/admin`):** Role-protected (`[Authorize(Roles = "Admin")]`) dashboard with revenue/order KPIs, product CRUD with soft-delete (`selling_status`), and order lifecycle management.
- **Legal & Compliance Pages:** Dedicated `/privacy` and `/terms` routes aligned with GDPR/PDPA transparency principles.

---

## 3. Architecture & Repository Structure

BeautyAI follows **Four-Layer Clean Architecture** on .NET 10, governed by **16 Architecture Decision Records** ([`docs/adr/`](docs/adr/)) and enforced automatically by `NetArchTest`:

```text
beauty_ai/
├── src/
│   ├── BeautyAI.Domain/              # Pure C# entities, invariants (INV-01), zero external dependencies
│   ├── BeautyAI.Application/         # Use cases, DTOs, suitability/conflict logic, repository interfaces
│   ├── BeautyAI.Infrastructure/      # EF Core 10 + Npgsql (14 tables, 3NF), Dify/Gemini adapters, PBKDF2 auth
│   ├── BeautyAI.Api/                 # ASP.NET Core 10 Web API (11 controllers, 69 HTTP endpoints, OpenAPI 3.0)
│   └── frontend/                     # React 19 + Vite 8 + TypeScript 5.7 SPA (16 pages, 17 routes)
├── tests/
│   ├── BeautyAI.ArchitectureTests/   # 14 NetArchTest & INV-01 reflection assertions
│   └── BeautyAI.UnitTests/           # 87 xUnit assertions across 14 suites (incl. VerdictParityTests)
├── scripts/                          # Dataset ETL, WebP image pipeline, Neon smoke tests, quality gates
├── docs/
│   ├── adr/                          # ADR-001 through ADR-016 (architecture decision records)
│   ├── _changes/                     # Formal Change/Delta Spec records & _archive/
│   ├── _plans/                       # Master plan & phase worklogs
│   ├── _states/                      # Session state snapshots
│   └── _ui-ux_design/                # UI/UX prototypes & design briefs
├── docker-compose.yml                # Local PostgreSQL 17 + API + Frontend stack
└── AGENTS.md                         # 7-level Constitutional Document Precedence Ladder
```

---

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Backend API** | C# .NET 10 (ASP.NET Core Web API) | 11 REST controllers, 69 HTTP endpoints, OpenAPI 3.0 spec generation |
| **ORM & Database** | EF Core 10 + Npgsql, PostgreSQL 17 (Local) / Neon Serverless (Prod) | 14 physical tables in Third Normal Form (3NF), B-tree & GIN trigram indexing |
| **Frontend SPA** | React 19.2.8, Vite 8.4.0, TypeScript 5.7.3 | 16 pages / 17 routes, `openapi-typescript` zero-drift DTOs (`ADR-008`) |
| **AI & Guardrails** | Dify RAG + Gemini 2.5 Flash + Rule-Based Fallback | Angela AI skincare assistant behind an adapter interface (`ADR-013`) |
| **Authentication** | JWT Bearer + PBKDF2-HMAC-SHA256 (100,000 iterations) | OWASP-compliant credential hashing & RBAC (`Customer`, `Admin`) |
| **Cloud & CI/CD** | Vercel (SPA), Render Docker (API), Neon (DB), GitHub Actions | 5-job CI/CD quality gate (`dotnet`, `vitest`, `tsc`, OpenAPI drift, security) |

---

## 5. Quick Start (Local Development)

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [Node.js 22 LTS](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local PostgreSQL 17)

### 1. Clone & Configure Environment
```bash
git clone https://github.com/keplertuyen/beauty_ai.git
cd beauty_ai
cp .env.example .env
```
Populate `.env` with your local PostgreSQL credentials and a 32+ character `JWT_SECRET` (optional: `DIFY_API_KEY` for live RAG responses; if omitted, Angela AI automatically uses the deterministic rule-based fallback).

### 2. Start PostgreSQL 17 via Docker
```bash
docker compose up -d postgres
```

### 3. Run the .NET 10 Backend API
```bash
dotnet restore
dotnet run --project src/BeautyAI.Api
```
The API listens on `http://localhost:5050` (Swagger / OpenAPI spec available in Development mode).

### 4. Run the React 19 Frontend
```bash
cd src/frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 6. Automated Testing & Performance

All five verification suites pass cleanly (**168 / 168 automated assertions**, 0 npm/NuGet vulnerabilities):

| Verification Suite | Scope | Assertions | Command |
|---|---|---:|---|
| **Architecture & INV-01** | Clean Architecture layer boundaries + reflection scan forbidding universal safety scores | 14 | `dotnet test tests/BeautyAI.ArchitectureTests` |
| **Backend Unit & Parity** | 14 xUnit suites covering suitability verdicts, 12-rule conflicts, PBKDF2 auth, checkout locking, verdict parity | 87 | `dotnet test tests/BeautyAI.UnitTests` |
| **Frontend Vitest / RTL** | React component & verdict rendering tests | 6 | `cd src/frontend && npm test` |
| **Python Asset Pipeline** | WebP image integrity, deduplication, and CSV ETL verification | 22 | `pytest scripts/tests` |
| **Production Write Smoke** | End-to-end authenticated write/read verification against Neon PostgreSQL | 39 | `python3 scripts/neon_write_smoke.py` |

**Database Optimisation Benchmark (8,494 products / 1,094,197 reviews):**
- Catalogue listing latency reduced from **33,584 ms → 80 ms** (~420× speedup) via composite B-tree indexing, pre-aggregated product rating columns, and keyset/projection query refactoring.

---

## 7. Documentation & Governance

This project was developed using an **8-Stage AI-Agent Document-Driven SDLC** (Syntheprise Framework), where canonical contracts in [`docs/`](docs/) take precedence over ad-hoc prompts (see [`AGENTS.md`](AGENTS.md)):

| Document | Path | Role |
|---|---|---|
| **Constitution & Precedence Ladder** | [`AGENTS.md`](AGENTS.md) | 7-level conflict arbitration ladder & QA-first rules |
| **Architecture & Contracts** | [`docs/architecture.md`](docs/architecture.md), [`docs/api-contract.md`](docs/api-contract.md), [`docs/data-contracts.md`](docs/data-contracts.md) | Clean Architecture seams, 69 HTTP endpoints, 14-table 3NF schema |
| **Architecture Decision Records** | [`docs/adr/`](docs/adr/) | 16 immutable ADRs (`ADR-001` to `ADR-016`) |
| **Security & LLM Policy** | [`docs/security-policy.md`](docs/security-policy.md), [`docs/llm-policy.md`](docs/llm-policy.md) | OWASP controls, PBKDF2, Stage 1 medical guardrails |
| **Change History & State Snapshots** | [`docs/_changes/`](docs/_changes/), [`docs/_states/`](docs/_states/) | Delta specs and auditable engineering session logs |

---

## 8. Academic Project Information

- **Programme:** BSc (Hons) Computing — Final Year Project (COMP1682)
- **Institution:** University of Greenwich (Vietnam Campus)
- **Author:** Huỳnh Đặng Trúc Uyên (Banner ID: `001407201` / Campus ID: `GCS230534`)
- **Supervisor:** Huỳnh Tấn Cảnh
- **Submission Date:** 29 November 2026
