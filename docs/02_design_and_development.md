# 02 — Design & Development Record: ARBITER

## 1. Visual Language & Design System
ARBITER rejects generic dark-purple AI chatbot templates in favor of a **Swiss precision intelligence desk** aesthetic inspired by forensic audit dossiers and regulatory terminals:
- **Color Palette:**
  - Header & Chrome: Deep Naval Slate (`#0d1f33`) with Cobalt Signal (`#174986`) primary actions.
  - Desk Surface: Crisp Technical Paper (`#f4f7fb` grid backdrop, `#ffffff` dossier sheets, `#e5edf5` hairlines).
  - Semantic Rulings: Corroborated Emerald (`#0a6b58` / `#e6f5f1`), Contested Amber (`#9a5b00` / `#fef7e6`), Refuted Crimson (`#b41736` / `#fcebef`).
- **Typography:** `IBM Plex Sans` (UI clarity), `IBM Plex Mono` (`tabular-nums` for latencies, tok/s telemetry, case IDs), and Editorial Serif for audit claims and cited source excerpts.
- **Progressive Native HTML Controls:** Native `<dialog>` (`closedby="any"` with pointer light-dismiss fallback) for API key settings and native `<details>` disclosures for expandable Tavily citations.

## 2. Core Modules
- `src/lib/nebius.ts` — OpenAI-compatible Nebius Token Factory client (`nvidia/Nemotron-3_5-Lightning` & `nvidia/Nemotron-3.5-Super-VL`), `<think>` / `reasoning_content` parsing, strict JSON extraction, and token throughput telemetry.
- `src/lib/tavily.ts` — Multi-query `advanced` live web reconnaissance with source deduplication and credibility tiering.
- `src/lib/composio.ts` — Structured outbound payloads (`GITHUB_CREATE_AN_ISSUE`, `NOTION_CREATE_PAGE`, `SLACK_SEND_MESSAGE`) with live execution when `COMPOSIO_API_KEY` is configured and honest simulated preview otherwise.
- `src/components/WarRoomApp.tsx` — Streaming NDJSON state machine, bilingual EN / 繁中 toggle, local archive persistence, and print/Markdown exports.
- `src/components/PipelineConduit.tsx` — Real-time 4-stage telemetry strip showing model IDs, live/simulated badges, latencies, and tok/s bars.
- `src/components/ClaimLedger.tsx` & `src/components/CrossExamPanel.tsx` — Verdict filtering, Red-Team Prosecutor vs. Corroboration Counsel split, live follow-up interrogation, and Composio dispatch workbench.
- `src/components/EvidenceMatrix.tsx` & `src/components/CaseCompareView.tsx` — Claim-to-source provenance matrix and side-by-side historical dossier comparison.

## 3. Live Production Verification & Fixes
- **Model Lifecycle Fix:** Migrated defaults and Vercel environment variables from deprecated Nemotron 3 endpoints to live `nvidia/Nemotron-3_5-Lightning` and `nvidia/Nemotron-3.5-Super-VL`.
- **Reasoning Token Budget Optimization:** Configured `chat_template_kwargs: { enable_thinking: false }` for Stage 02 fast JSON triage (~1.41s, `245.4 tok/s`) and raised Stage 03 `Nemotron-3.5-Super-VL` `max_tokens` to `9000` (~12.07s, `478.8 tok/s`), achieving `13.54s` end-to-end live verification on Vercel.
- **Production Build & Browser QA:** Verified `next build` with zero lint/TypeScript errors and validated the full live workflow end-to-end on `https://arbiter-nebius-2027.vercel.app` during 1080p browser capture.
