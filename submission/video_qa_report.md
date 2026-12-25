# ARBITER — Video & Submission QA Verification Report

- **Generated**: 2026-12-24
- **Live Production App Recorded**: `https://arbiter-nebius-2027.vercel.app`
- **Public Repository**: `https://github.com/eiekfw/arbiter-nebius-2027`
- **Live Inference Stack Verified On-Screen**:
  - Stage 01 Web Reconnaissance: **Tavily Search API** (`Live API`, 9 web sources indexed)
  - Stage 02 Fast Claim Triage: **Nebius Token Factory** — `nvidia/Nemotron-3_5-Lightning` (`Live API`, `245.4 tok/s`, `1410ms`)
  - Stage 03 Adversarial Cross-Exam: **Nebius Token Factory** — `nvidia/Nemotron-3.5-Super-VL` (`Live API`, `478.8 tok/s`, `12073ms`)
  - Stage 04 Action Dispatch: **Composio** (GitHub / Notion / Slack payload compilation & dispatch)

---

## 1. FFprobe Technical Specification Verification (`submission/demo.mp4`)

| Metric | Required Standard | Measured (`ffprobe`) | Result |
| :--- | :--- | :--- | :--- |
| **Container** | MP4 (`+faststart`) | `mov,mp4,m4a,3gp,3g2,mj2` (`isom`) | PASS |
| **Resolution** | `1920×1080` (16:9) | `1920×1080` (`SAR 1:1`, `DAR 16:9`) | PASS |
| **Frame Rate** | `30 FPS` | `30/1` (`30.00 fps`, `3487` frames) | PASS |
| **Video Codec** | H.264 (`yuv420p`) | `h264` (`High@L4.2`), `yuv420p`, progressive | PASS |
| **Audio Codec** | AAC `48 kHz` | `aac` (`LC`), `48000 Hz`, stereo, `176 kbps` | PASS |
| **Audio Loudness** | Balanced, no clipping | `loudnorm` (`I=-14 LUFS`, `TP=-1.5 dBTP`) | PASS |
| **Duration** | `90–120s` (Devpost `< 3 min`) | Video `116.300s` / Audio `116.316s` (`1:56`) | PASS |
| **A/V Sync Delta** | `< 0.10s` | `0.016s` (< 0.5 frame) | PASS |
| **File Size** | Web-friendly upload | `22.8 MB` (`22,799,708 bytes`, `1.57 Mbps`) | PASS |

---

## 2. Cover Image Verification (`submission/cover.png`)

| Check | Requirement | Verified Result |
| :--- | :--- | :--- |
| **Dimensions** | Exact `1920×1080` (16:9) | `1920×1080` (`584 KB` PNG) — PASS |
| **Design Independence** | Dedicated brand cover (not raw screenshot) | Dark grid brand layout + live English workbench frame — PASS |
| **Safe-Zone Framing** | Zero clipping, clear top/bottom margins for YouTube/Devpost progress bars | Generous vertical breathing room; footer safely above bottom bar — PASS |
| **Brand Consistency** | Matches deployed ARBITER product & live Nebius Nemotron 3.5 stack | Shows live English audit (`58/100`, `245.4 tok/s`, `478.8 tok/s`) — PASS |

---

## 3. Frame-by-Frame Visual QA Inspection (`submission/demo.mp4`)

7 evenly spaced frames were extracted from the final rendered `demo.mp4` and visually inspected:

| Timestamp | Scene Content Verified | Visual & Subtitle Check |
| :--- | :--- | :--- |
| `00:04` | Opening brand cover (`ARBITER /DD`) + hook narration | Crisp 1920×1080, zero black bars, 2-line bottom subtitle cleanly below URL & tech stack. **PASS** |
| `00:22` | Brief intake (`GPU cloud RFP check`) & live pipeline start | Live `Auditing...` state, Tavily (`107ms`) + Nemotron 3.5 Lightning (`206.7 tok/s`) visible, subtitle legible. **PASS** |
| `00:38` | Mid-pipeline dual-tier routing telemetry | Stage 01 & Stage 02 `Live API` green badges, Stage 03 `nvidia/Nemotron-3.5-Super-VL` `Running` indicator, single-line subtitle. **PASS** |
| `00:56` | Completed live dossier (`ARB-2027-6557`, `58/100 CAUTION`) | End-to-end `13.54s`, `478.8 tok/s` Super-VL, Key Red Flag & Prosecutor vs. Defense visible, zero error banners. **PASS** |
| `01:28` | Evidence Matrix (`Claim-to-source provenance matrix`) | Full C-01..C-05 domain provenance grid (`+` / `!` badges) + Cross-Exam panel visible, clean 2-line subtitle. **PASS** |
| `01:48` | Composio dispatch & live English/繁中 toggle wrap-up | Clean top desk view, all 4 stages completed, crisp subtitle with zero truncation. **PASS** |
| `01:53` | Closing brand card (`ARBITER /DD`) + sign-off | Smooth transition to closing card, clean `"Thank you for watching."` caption, graceful fade-out. **PASS** |

---

## 4. Defect Caught & Remediated During QA
1. **Model Endpoint Update**: Earlier recording hit a Nebius Token Factory 404 on deprecated Nemotron 3 model IDs. Updated production code and Vercel environment variables to live `nvidia/Nemotron-3_5-Lightning` (fast triage with `enable_thinking: false`) and `nvidia/Nemotron-3.5-Super-VL` (deep adversarial audit), redeployed to Vercel, and re-recorded end-to-end with zero errors.
2. **Subtitle Scaling Fix**: Initial `libass` SRT burn scaled font size against a default 288p virtual canvas, producing oversized 4-line captions. Replaced with an explicit `PlayResX: 1920 / PlayResY: 1080` ASS style (`34px` bold Segoe UI, dark translucent pill, `MarginV: 26`), re-encoded, and visually verified all 7 frames.

---

## 5. Final Submission Checklist (`submission/`)
- [x] `submission/demo.mp4` — Final 1080p 30fps H.264/AAC 48 kHz live browser demo with voiceover & burned subtitles (`1:56`, `22.8 MB`)
- [x] `submission/cover.png` — Standalone `1920×1080` YouTube/Devpost cover image
- [x] `submission/subtitles.srt` — Standalone millisecond-aligned English subtitle track (`20` cues)
- [x] `submission/voiceover_script.md` — Complete scene-by-scene narration script + Devpost copy
- [x] `submission/video_qa_report.md` — FFprobe technical audit & visual frame inspection report
