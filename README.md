# ARBITER — Adversarial Multi-Agent Technical Due-Diligence War Room

Built for the **Nebius AI Builder Hackathon (2026–2027)** targeting **Grand Prize**, **Best Use of NVIDIA**, **Best Use of Tavily**, and **Best Use of Composio**.

- **Live Demo:** https://arbiter-nebius-2027.vercel.app
- **Demo Video (YouTube):** https://youtu.be/UHv7tBucD_c
- **Repository:** https://github.com/eiekfw/arbiter-nebius-2027

![ARBITER Cover](./submission/cover.png)

ARBITER transforms raw technical claims—AI startup benchmarks, open-source repositories, and GPU cloud RFPs—into a grounded, adversarially cross-examined intelligence dossier in seconds.

## 4-Stage Dual-Tier Pipeline

1. **Stage 01 — Live Web Reconnaissance (`Tavily Search API`)**
   Runs parallel `advanced` search queries targeting official docs, benchmark reports, GitHub licenses, and security advisories, returning domain-classified evidence (`S-01`..`S-09`).
2. **Stage 02 — Fast Claim Triage (`nvidia/Nemotron-3_5-Lightning` on Nebius Token Factory)**
   Extracts 4–5 atomic, falsifiable claims across Architecture, Benchmarks, Security, Licensing, and Commercial dimensions (~1.4s, 245+ tok/s with non-thinking structured JSON mode).
3. **Stage 03 — Adversarial Cross-Examination (`nvidia/Nemotron-3.5-Super-VL` on Nebius Token Factory)**
   Runs a structured **Red-Team Prosecutor** vs. **Corroboration Counsel** debate grounded strictly in cited Tavily source IDs (478+ tok/s), outputting a 0–100 Integrity Index, 4-axis risk breakdown, key red flag, and `CORROBORATED` / `CONTESTED` / `REFUTED` rulings.
4. **Stage 04 — Interactive Interrogation, Provenance & Action Dispatch (`Composio`)**
   - **Live Follow-Up Interrogation:** Challenge any claim ruling via `/api/followup` grounded in the dossier's cited evidence.
   - **Claim-to-Source Evidence Matrix:** Visual grid mapping every claim against corroborating (`+`) or contradicting (`!`) domains.
   - **Historical Case Comparison:** Side-by-side comparison of archived dossiers across Integrity Delta, 4-axis Risk Dimensions, Verdict Distribution, and live Nebius Token Factory telemetry.
   - **Composio Action Dispatch & Exports:** One-click payloads for GitHub Issues, Notion Dossiers, and Slack Alerts, plus Markdown export, print-ready PDF briefs, and bilingual **EN / 繁中** support.

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── api/            # /api/investigate, /api/followup, /api/dispatch, /api/status
│   │   ├── globals.css     # Swiss precision design tokens & native <dialog>/<details> styles
│   │   └── page.tsx        # Main entry
│   ├── components/         # WarRoomApp, PipelineConduit, ClaimLedger, CrossExamPanel,
│   │                       # EvidenceMatrix, CaseCompareView, ApiSettingsDialog
│   └── lib/                # nebius.ts, tavily.ts, composio.ts, i18n.ts, presets.ts, types.ts
├── docs/                   # Project proposal & design/development documentation
├── submission/             # Cover art, voiceover script, subtitles, QA report (demo.mp4 local)
├── .env.example            # Environment variable template
└── LICENSE                 # MIT License
```

## Quick Start

```bash
npm install
cp .env.example .env.local
# Set NEBIUS_API_KEY (and optional TAVILY_API_KEY / COMPOSIO_API_KEY)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## License

MIT — see [LICENSE](./LICENSE).
