# ARBITER — Multi-Agent Technical & Intelligence Due-Diligence War Room

Built for the **Nebius AI Builder Hackathon (2026–2027)** targeting **Grand Prize**, **Best Use of NVIDIA**, **Best Use of Tavily**, and **Best Use of Composio**.

ARBITER transforms raw technical claims—startup pitch decks, open-source repositories, vendor RFPs, and benchmark announcements—into an adversarial, source-cited due-diligence dossier in seconds.

## Key Capabilities

- **4-Stage Dual-Tier Inference Conduit (`Nebius Token Factory` + `NVIDIA Nemotron 3`)**
  1. **Tavily Live Web Reconnaissance:** Parallel `advanced` queries targeting primary documentation, GitHub `LICENSE`/CVE records, and third-party evaluations with credibility tiering.
  2. **NVIDIA Nemotron 3 Nano (`3B/30B` MoE) Fast Triage:** Sub-second atomic claim extraction with real-time `tok/s`, latency, and MoE routing time-saved telemetry vs. monolithic 120B execution.
  3. **NVIDIA Nemotron 3 Super (`12B/120B` MoE) Adversarial Cross-Exam:** Structured Red-Team Prosecutor vs. Corroboration Counsel rulings (`CORROBORATED`, `CONTESTED`, `REFUTED`) and 4-axis Integrity Index (`0–100`).
  4. **Composio Action Dispatch:** One-click outbound execution to GitHub Issues, Notion Dossiers, and Slack Alerts, plus Markdown export and print-ready PDF briefs.
- **Bilingual EN / 繁中 Interface & Generation:** Instant UI toggle that also instructs live NVIDIA Nemotron models to generate authoritative Traditional Chinese or English dossiers.
- **Claim-to-Source Provenance Matrix:** Interactive bipartite matrix mapping every claim against every Tavily source (`Supports +`, `Contradicts !`, `Mixed ±`).
- **Persistent Archive & Historical Case Comparison:** Automatically archives investigations in local storage and compares any two dossiers side by side across Integrity Delta, 4-axis Risk Dimensions, Verdict Distribution, and Nebius Telemetry—with one-click comparison Markdown export.
- **Live Follow-Up Adversarial Interrogation:** Challenge any claim ruling with pointed follow-up questions powered by `/api/followup` on NVIDIA Nemotron 3 Nano grounded in the cited Tavily evidence.

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add your NEBIUS_API_KEY (and optional TAVILY_API_KEY / COMPOSIO_API_KEY)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## License

MIT — see [LICENSE](./LICENSE).
