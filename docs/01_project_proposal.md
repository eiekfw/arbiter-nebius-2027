# 01 — Project Proposal: ARBITER

## 1. Hackathon Alignment
- **Event:** Nebius AI Builder Hackathon (2026–2027)
- **Target Tracks:** Grand Prize (`$20,000 USD`), Best Use of NVIDIA (`$5,000 USD`), Best Use of Tavily, Best Use of Composio
- **Product Name:** **ARBITER** — Adversarial Multi-Agent Technical Due-Diligence War Room
- **Live URL:** https://arbiter-nebius-2027.vercel.app
- **Demo Video:** https://youtu.be/UHv7tBucD_c

## 2. Core Problem & Target Audience
Engineering leaders, security architects, and technical investors routinely evaluate AI startup benchmark claims, open-source supply chains, and GPU cloud RFPs. Verifying marketing assertions against actual licenses, security advisories, and reproducible benchmarks takes hours of manual cross-referencing. Existing generic chat wrappers either hallucinate or summarize vendor claims uncritically.

## 3. Differentiated Solution
ARBITER turns due diligence into a structured, adversarial, dual-tier multi-agent pipeline:
1. **Live Primary-Source Grounding (Tavily):** Retrieves domain-tiered live sources rather than relying on stale model weights.
2. **Dual-Tier NVIDIA Nemotron 3.5 Routing on Nebius Token Factory:**
   - Fast claim triage (`nvidia/Nemotron-3_5-Lightning`, non-thinking JSON mode, ~1.4s / 245+ tok/s) extracts atomic falsifiable statements.
   - Deep adversarial cross-examination (`nvidia/Nemotron-3.5-Super-VL`, 478+ tok/s) forces explicit **Red-Team Prosecutor** vs. **Corroboration Counsel** debate grounded strictly in cited source IDs (`S-01`..`S-09`).
3. **Actionable Enterprise Outputs:** Integrity Index (0–100), 4-axis risk scorecard, Claim-to-Source Evidence Matrix, Historical Case Comparison, interactive follow-up interrogation, bilingual EN / 繁中 support, and Composio dispatch to GitHub, Notion, and Slack.

## 4. System Architecture
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 (deployed on Vercel).
- **Streaming Orchestration (`/api/investigate`):** NDJSON streaming pipeline reporting live stage transitions, latency, and token-per-second telemetry.
- **Interactive Interrogation (`/api/followup`):** Claim-scoped live Nemotron 3.5 follow-up Q&A grounded in retrieved Tavily snippets.
- **Outbound Action Router (`/api/dispatch`):** Composio-formatted payload generation & live execution for GitHub, Notion, and Slack.
