# ARBITER — Official Demo Voiceover Script & Devpost Copy

- **Target Runtime**: ~100–115 seconds (`1920×1080`, 16:9, 30 FPS, H.264 + AAC 48 kHz)
- **Narration Voice**: English (`en-US-AndrewNeural`, natural authoritative cadence)
- **Live URL**: `https://arbiter-nebius-2027.vercel.app`
- **GitHub Repo**: `https://github.com/eiekfw/arbiter-nebius-2027`

---

## 1. Scene-by-Scene Voiceover Script

| Scene | Visual Flow (Real Browser Capture) | Voiceover Narration |
| :--- | :--- | :--- |
| **Scene 1 — Title & Hook** | Brand title card (`cover.png`) smooth reveal into the live ARBITER desk. | Engineering leaders spend hours verifying AI startup benchmarks, open-source licenses, and cloud RFP claims. Meet ARBITER — an adversarial multi-agent technical due-diligence desk powered by Nebius Token Factory and NVIDIA Nemotron 3.5. |
| **Scene 2 — Brief Intake & Launch** | Live app at `arbiter-nebius-2027.vercel.app`. Selecting the `GPU cloud RFP check` brief, showing target & stress-test claim, and clicking `Run audit`. | Instead of trusting vendor slide decks, you enter any target product, repository, or RFP claim, or load a structured brief. Clicking Run Audit launches a live, four-stage multi-agent verification conduit in real time. |
| **Scene 3 — Reconnaissance & Fast Triage** | Live pipeline telemetry progressing through Stage 01 (`Tavily Search API`, live sources retrieved) and Stage 02 (`nvidia/Nemotron-3_5-Lightning` fast claim triage). | First, ARBITER runs live web reconnaissance through the Tavily Search API to gather grounded primary sources. Next, our dual-tier router invokes NVIDIA Nemotron 3.5 Lightning on Nebius Token Factory to triage raw snippets into atomic, falsifiable claims at high throughput. |
| **Scene 4 — Adversarial Cross-Exam & Verdict** | Stage 03 (`nvidia/Nemotron-3.5-Super-VL`) completes; live Integrity Index, 4-axis risk bars, key red flag, and Verified Claim Ledger appear. | Those claims escalate to NVIDIA Nemotron 3.5 Super-VL for deep adversarial cross-examination. For every claim, a red-team prosecutor hunts for methodology flaws and licensing traps, while a corroboration counsel weighs supporting evidence, producing an Integrity Index and grounded verdict. |
| **Scene 5 — Claim Drill-Down & Live Interrogation** | Clicking individual claims in the ledger, reviewing Prosecutor vs. Defense arguments & citations, and submitting a live follow-up question to Nemotron 3.5. | Every ruling stays transparent and interactive. Engineers can inspect each claim's prosecutor versus defense record, verify cited sources, or run a live follow-up interrogation directly against Nemotron 3.5 to probe deployment edge cases. |
| **Scene 6 — Evidence Matrix & Case Comparison** | Switching to `Evidence matrix` (claim-to-source provenance grid) and `Case comparison` (4-axis delta bars & Nebius latency/throughput benchmarks). | Switching to the Evidence Matrix maps every claim directly to corroborating or contradicting domains. And Historical Case Comparison benchmarks multiple dossiers side by side across technical rigor, security posture, license hygiene, and real Nebius telemetry. |
| **Scene 7 — Action Dispatch & Closing** | Scrolling to Composio Action Dispatch (GitHub / Notion / Slack) & export controls, transitioning cleanly to closing brand card (`cover.png`). | Finally, teams can export executive dossiers or dispatch verdicts straight to GitHub, Notion, or Slack through Composio, with full bilingual English and Traditional Chinese support. ARBITER — built live on Nebius Token Factory. Thank you for watching. |

---

## 2. Devpost Submission Copy

**Project Name**: ARBITER  
**Tagline**: Adversarial multi-agent technical due-diligence desk powered by Nebius Token Factory, NVIDIA Nemotron 3.5, Tavily, and Composio.

### Inspiration
Evaluating AI startups, open-source supply chains, and cloud RFPs requires hours of cross-referencing documentation, benchmarks, security advisories, and software licenses. Engineering and procurement teams frequently rely on vendor marketing because rigorous due diligence is too slow. We built ARBITER as a live "War Room" that automates adversarial fact-checking with dual-tier NVIDIA Nemotron 3.5 inference on Nebius Token Factory.

### What It Does
ARBITER takes any technical target and stress-test claim through a real-time four-stage conduit:
1. **Live Web Reconnaissance (Tavily Search API)** — Gathers fresh, domain-classified evidence across primary docs, benchmarks, and security reports.
2. **Fast Claim Triage (`nvidia/Nemotron-3_5-Lightning` on Nebius Token Factory)** — Extracts atomic, falsifiable technical, licensing, and security claims at high speed.
3. **Adversarial Cross-Examination (`nvidia/Nemotron-3.5-Super-VL` on Nebius Token Factory)** — Runs a structured Red-Team Prosecutor vs. Corroboration Counsel debate grounded strictly in cited source IDs, outputting an Integrity Index (0–100), 4-axis risk breakdown, and `CORROBORATED` / `CONTESTED` / `REFUTED` rulings.
4. **Interactive Interrogation, Provenance & Action Dispatch** — Supports live follow-up questioning, a visual Claim-to-Source Evidence Matrix, side-by-side Historical Case Comparison, Markdown/PDF export, bilingual EN / zh-TW UI, and Composio action dispatch to GitHub, Notion, and Slack.

### How We Built It
- **Frontend & API**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, deployed on Vercel (`https://arbiter-nebius-2027.vercel.app`).
- **Dual-Tier NVIDIA Inference**: Direct integration with the OpenAI-compatible **Nebius Token Factory API** routing fast extraction to `nvidia/Nemotron-3_5-Lightning` and deep adversarial synthesis to `nvidia/Nemotron-3.5-Super-VL`, with live token-per-second and latency telemetry.
- **Grounded Search & Tooling**: **Tavily Search API** for real-time evidence gathering and **Composio** for outbound workflow dispatch.
