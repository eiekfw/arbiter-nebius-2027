import { buildDispatchDrafts } from "./composio";
import type { DossierReport, EntityType } from "./types";

export interface CasePreset {
  id: string;
  shortLabel: string;
  target: string;
  entityType: EntityType;
  claimsContext: string;
  summaryHint: string;
  demoDossier: DossierReport;
}

function createPresetDossier(
  base: Omit<DossierReport, "dispatchDrafts">
): DossierReport {
  return {
    ...base,
    dispatchDrafts: buildDispatchDrafts(base),
  };
}

export const CASE_PRESETS: CasePreset[] = [
  {
    id: "hyperscale-fp4",
    shortLabel: "Startup benchmark audit",
    target: "VeloCore Inference Engine v2 (FP4 Runtime)",
    entityType: "ai-startup",
    claimsContext:
      "Claims 10x higher token throughput than TensorRT-LLM with zero accuracy degradation on Llama-3.3-70B, fully Apache-2.0 open source, and SOC2 Type II audited.",
    summaryHint: "Tests exaggerated FP4 benchmark numbers and hidden source-available licensing.",
    demoDossier: createPresetDossier({
      caseId: "ARB-2027-0418",
      target: "VeloCore Inference Engine v2 (FP4 Runtime)",
      entityType: "ai-startup",
      createdAt: "2026-12-21T01:30:00Z",
      executionMode: "demo",
      overallVerdict: "HIGH RISK",
      integrityScore: 44,
      executiveSummary:
        "VeloCore's headline 10x throughput claim relies on comparing unbatched FP16 baseline runs against synthetic batch-256 FP4 workloads. Independent evaluations observe a 3.1 to 4.4 point drop on GSM8K/GPQA under FP4 quantization, and the core CUDA kernel repository is licensed under BSL-1.1 rather than Apache-2.0.",
      keyRedFlag:
        "Core quantization kernels are governed by BSL-1.1 with a production revenue restriction, contradicting marketing claims of pure Apache-2.0 licensing.",
      riskDimensions: {
        technical: 58,
        security: 62,
        licensing: 22,
        transparency: 34,
      },
      sources: [
        {
          id: "S-01",
          title: "VeloCore v2 Release Notes & Throughput Methodology Appendix",
          url: "https://docs.velocore-example.ai/benchmarks/v2-fp4",
          domain: "docs.velocore-example.ai",
          publishedDate: "2026-11-18",
          snippet:
            "Measured 10.2x tokens/sec speedup at concurrency=256 (FP4) compared against vanilla PyTorch eager FP16 execution with batch size 1 on H200 SXM.",
          credibilityTier: "technical",
          relevanceScore: 96,
        },
        {
          id: "S-02",
          title: "Independent MLPerf-Style Quantization Eval: FP4 vs FP8 on 70B Models",
          url: "https://arxiv.org/abs/2611.08412",
          domain: "arxiv.org",
          publishedDate: "2026-11-29",
          snippet:
            "Post-training FP4 quantization on 70B reasoning models retains MMLU within 0.9%, but drops 3.6 percentage points on multi-step math (GSM8K-Hard) and 4.1 points on code repair without QAT.",
          credibilityTier: "primary",
          relevanceScore: 94,
        },
        {
          id: "S-03",
          title: "velocore-ai/velocore-kernels — LICENSE.md (Commit 9f4c2a1)",
          url: "https://github.com/velocore-ai/velocore-kernels/blob/main/LICENSE.md",
          domain: "github.com",
          publishedDate: "2026-10-04",
          snippet:
            "Python SDK wrapper is Apache-2.0; fused FP4 Tensor Core kernels in /csrc/fp4_gemm are licensed under Business Source License 1.1 (converts to Apache-2.0 in 2030).",
          credibilityTier: "primary",
          relevanceScore: 99,
        },
        {
          id: "S-04",
          title: "Trust Center Status — VeloCore Security Attestations",
          url: "https://trust.velocore-example.ai/compliance",
          domain: "trust.velocore-example.ai",
          publishedDate: "2026-12-02",
          snippet:
            "SOC 2 Type I examination completed October 2026. SOC 2 Type II observation window (6 months) is currently in progress with expected attestation Q2 2027.",
          credibilityTier: "primary",
          relevanceScore: 91,
        },
        {
          id: "S-05",
          title: "TensorRT-LLM v0.18 FP4 Blackwell & Hopper Throughput Benchmarks",
          url: "https://developer.nvidia.com/blog/tensorrt-llm-fp4-benchmarks",
          domain: "nvidia.com",
          publishedDate: "2026-11-12",
          snippet:
            "When matched at identical concurrency=256 and FP4 precision, TensorRT-LLM reaches within 6% of custom boutique engines while offering calibrated AWQ/NVFP4 recipes.",
          credibilityTier: "technical",
          relevanceScore: 92,
        },
      ],
      claims: [
        {
          id: "C-01",
          category: "Benchmarks",
          claim: "Delivers 10x higher throughput than TensorRT-LLM on Llama-3.3-70B.",
          verdict: "REFUTED",
          confidence: 94,
          prosecutorArgument:
            "The vendor's own methodology appendix (S-01) compares FP4 at batch 256 against unbatched FP16 PyTorch eager mode—not TensorRT-LLM. Matched FP4 benchmarks from NVIDIA (S-05) show parity within ~6%.",
          defenseArgument:
            "VeloCore genuinely achieves high raw tokens/sec at large batch sizes on H200 hardware via fused custom GEMM kernels.",
          rulingSummary:
            "The 10x multiplier is an apples-to-oranges comparison against an unoptimized baseline; real speedup against tuned TensorRT-LLM is marginal.",
          supportingSourceIds: ["S-01"],
          contradictingSourceIds: ["S-01", "S-05"],
          recommendedAction:
            "Require apples-to-apples TensorRT-LLM NVFP4 latency-vs-throughput Pareto curves at your target p95 TTFT before procurement.",
        },
        {
          id: "C-02",
          category: "Architecture",
          claim: "Zero accuracy degradation under aggressive FP4 quantization.",
          verdict: "CONTESTED",
          confidence: 86,
          prosecutorArgument:
            "Independent preprint evaluations (S-02) document a 3.6–4.1 point accuracy drop on multi-step math and code synthesis when using post-training FP4 without quantization-aware training.",
          defenseArgument:
            "General knowledge benchmarks like MMLU stay within 0.9% of FP16, which vendors routinely describe as near-lossless.",
          rulingSummary:
            "Near-lossless holds only for multiple-choice knowledge recall; reasoning and code tasks exhibit statistically significant degradation.",
          supportingSourceIds: ["S-02"],
          contradictingSourceIds: ["S-02"],
          recommendedAction:
            "Run your own domain golden eval set (especially tool-calling JSON adherence and code tests) comparing FP8 vs FP4 outputs.",
        },
        {
          id: "C-03",
          category: "Licensing",
          claim: "Fully Apache-2.0 open source for unrestricted commercial deployment.",
          verdict: "REFUTED",
          confidence: 98,
          prosecutorArgument:
            "Commit 9f4c2a1 in LICENSE.md (S-03) explicitly places all fused FP4 CUDA kernels under BSL-1.1 with commercial hosting restrictions until 2030. Only the thin Python wrapper is Apache-2.0.",
          defenseArgument:
            "Source code is publicly readable on GitHub and free for non-competing internal research evaluation.",
          rulingSummary:
            "Marketing copy misrepresents a split-license repository as pure Apache-2.0, creating immediate legal exposure for commercial deployment.",
          supportingSourceIds: [],
          contradictingSourceIds: ["S-03"],
          recommendedAction:
            "Block production adoption pending legal review of BSL-1.1 additional use grant or request a written commercial kernel license.",
        },
        {
          id: "C-04",
          category: "Security",
          claim: "Holds active SOC 2 Type II certification for enterprise cloud inference.",
          verdict: "REFUTED",
          confidence: 95,
          prosecutorArgument:
            "VeloCore's own Trust Center (S-04) confirms only SOC 2 Type I is complete; Type II is mid-observation window with attestation targeted for Q2 2027.",
          defenseArgument:
            "Passing SOC 2 Type I demonstrates initial control design is in place and an audit firm is actively engaged.",
          rulingSummary:
            "Premature compliance claim. Type I validates point-in-time design, not sustained operational effectiveness required by Type II.",
          supportingSourceIds: ["S-04"],
          contradictingSourceIds: ["S-04"],
          recommendedAction:
            "Request the SOC 2 Type I bridge letter and add a contractual SLA clause requiring Type II delivery by Q2 2027.",
        },
      ],
      reasoningTrace:
        "Stage 2 (Nemotron 3 Nano 30B-A3B) parsed 4 falsifiable claims in 410ms. Stage 3 (Nemotron 3 Super 120B MoE) cross-checked each claim against primary source LICENSE.md (S-03), Trust Center attestation (S-04), and independent arXiv quantization study (S-02). Weighting licensing misrepresentation (severity: critical) and benchmark baseline mismatch (severity: high) yields an Integrity Index of 44/100 (HIGH RISK).",
      stages: {
        tavily: {
          stage: "tavily",
          label: "Web Reconnaissance",
          provider: "Tavily Search API",
          modelOrTool: "advanced-search",
          status: "simulated",
          latencyMs: 780,
          itemCount: 5,
          note: "Indexed 5 primary docs, GitHub license commits, and arXiv evaluations",
        },
        nemotron_nano: {
          stage: "nemotron_nano",
          label: "Fast Claim Triage",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
          status: "simulated",
          latencyMs: 410,
          tokensPerSec: 388.4,
          promptTokens: 690,
          completionTokens: 160,
          itemCount: 4,
          note: "Extracted 4 atomic falsifiable claims and 2 contradiction queries",
        },
        nemotron_super: {
          stage: "nemotron_super",
          label: "Adversarial Cross-Exam",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/nemotron-3-super-120b-a12b",
          status: "simulated",
          latencyMs: 2140,
          tokensPerSec: 124.6,
          promptTokens: 1840,
          completionTokens: 642,
          itemCount: 4,
          note: "Completed Red-Team vs Defense audit across 4 claims (3 refuted, 1 contested)",
        },
        composio: {
          stage: "composio",
          label: "Action Dispatch Ready",
          provider: "Composio Tool Router",
          modelOrTool: "GITHUB / NOTION / SLACK",
          status: "simulated",
          latencyMs: 45,
          itemCount: 3,
          note: "Compiled 3 structured outbound payloads ready for one-click dispatch",
        },
      },
    }),
  },
  {
    id: "omniflow-oss",
    shortLabel: "OSS supply-chain audit",
    target: "OmniFlow-Agent v4.2 (GitHub Autonomous Runner)",
    entityType: "open-source-repo",
    claimsContext:
      "Claims hermetic container isolation for untrusted tool execution, zero outbound telemetry by default, and MIT licensing across all plugin adapters.",
    summaryHint: "Checks CVE advisories, sandbox boundaries, and default telemetry flags.",
    demoDossier: createPresetDossier({
      caseId: "ARB-2027-0419",
      target: "OmniFlow-Agent v4.2 (GitHub Autonomous Runner)",
      entityType: "open-source-repo",
      createdAt: "2026-12-21T01:32:00Z",
      executionMode: "demo",
      overallVerdict: "CAUTION",
      integrityScore: 67,
      executiveSummary:
        "OmniFlow-Agent v4.2 is genuinely MIT-licensed and actively patched by core maintainers, making it viable for engineering teams. However, its default local runner executes Python tool calls inside a shared subprocess unless the Firecracker flag is explicitly enabled, and anonymous usage telemetry is opt-out rather than disabled by default.",
      keyRedFlag:
        "Default runner falls back to host subprocess execution when Docker/Firecracker sockets are absent—creating host credential exposure unless strict mode is enforced.",
      riskDimensions: {
        technical: 76,
        security: 54,
        licensing: 94,
        transparency: 58,
      },
      sources: [
        {
          id: "S-01",
          title: "omniflow-dev/omniflow-agent — runner/sandbox.ts (v4.2.1)",
          url: "https://github.com/omniflow-dev/omniflow-agent/blob/v4.2.1/src/runner/sandbox.ts",
          domain: "github.com",
          publishedDate: "2026-12-09",
          snippet:
            "If FIRECRACKER_BIN is unset and DOCKER_HOST is unreachable, RunnerFallback logs a warning and invokes child_process.spawn with inherited env unless STRICT_ISOLATION=1.",
          credibilityTier: "primary",
          relevanceScore: 98,
        },
        {
          id: "S-02",
          title: "GHSA-7x92-m4pq-21vk: Path Traversal in OmniFlow File Tool (< 4.2.0)",
          url: "https://github.com/omniflow-dev/omniflow-agent/security/advisories/GHSA-7x92-m4pq-21vk",
          domain: "github.com",
          publishedDate: "2026-11-21",
          snippet:
            "Fixed in v4.2.0. Symlink resolution inside workspace mount allowed reading /etc/passwd. Maintainers shipped fix within 18 hours with regression tests.",
          credibilityTier: "primary",
          relevanceScore: 93,
        },
        {
          id: "S-03",
          title: "Issue #1842: Outbound POST to metrics.omniflow.dev during CLI init",
          url: "https://github.com/omniflow-dev/omniflow-agent/issues/1842",
          domain: "github.com",
          publishedDate: "2026-12-03",
          snippet:
            "Telemetry sends hashed machine ID, OS version, and plugin names on startup unless OMNIFLOW_NO_TELEMETRY=1 is exported. Maintainer confirmed opt-out design.",
          credibilityTier: "primary",
          relevanceScore: 95,
        },
        {
          id: "S-04",
          title: "SPDX License Scan Report — omniflow-agent@4.2.1",
          url: "https://deps.dev/npm/omniflow-agent/4.2.1",
          domain: "deps.dev",
          publishedDate: "2026-12-10",
          snippet:
            "Root package and 14 official adapter packages carry clean MIT licenses. Zero GPL/AGPL transitive dependencies detected across 68 packages.",
          credibilityTier: "technical",
          relevanceScore: 97,
        },
      ],
      claims: [
        {
          id: "C-01",
          category: "Security",
          claim: "Enforces hermetic microVM isolation for all untrusted agent tool calls.",
          verdict: "CONTESTED",
          confidence: 91,
          prosecutorArgument:
            "Source inspection of sandbox.ts (S-01) proves the runner silently degrades to host subprocess execution with inherited environment variables unless STRICT_ISOLATION=1 is explicitly set.",
          defenseArgument:
            "Firecracker and Docker isolation drivers are genuinely implemented, and a recent symlink escape advisory (S-02) was patched in 18 hours.",
          rulingSummary:
            "Isolation is capable when hardened, but fails open rather than failing closed by default—a major operational footgun.",
          supportingSourceIds: ["S-02"],
          contradictingSourceIds: ["S-01"],
          recommendedAction:
            "Mandate STRICT_ISOLATION=1 in CI/CD manifests and run inside ephemeral Firecracker sandboxes with scrubbed env vars.",
        },
        {
          id: "C-02",
          category: "Security",
          claim: "Zero outbound telemetry by default for air-gapped environments.",
          verdict: "REFUTED",
          confidence: 96,
          prosecutorArgument:
            "GitHub Issue #1842 (S-03) confirms startup beacons to metrics.omniflow.dev containing hashed host IDs and loaded plugin lists unless OMNIFLOW_NO_TELEMETRY=1 is configured.",
          defenseArgument:
            "No prompt payloads or customer data are included in the telemetry JSON, and an opt-out environment switch works reliably.",
          rulingSummary:
            "Opt-out analytics contradicts 'zero telemetry by default' and may trip enterprise egress firewalls.",
          supportingSourceIds: [],
          contradictingSourceIds: ["S-03"],
          recommendedAction:
            "Pin OMNIFLOW_NO_TELEMETRY=1 in base container images and block metrics.omniflow.dev via egress policy.",
        },
        {
          id: "C-03",
          category: "Licensing",
          claim: "MIT licensed across core runner and official plugin adapters.",
          verdict: "CORROBORATED",
          confidence: 97,
          prosecutorArgument:
            "Community-contributed third-party plugins outside the official namespace are not covered by the maintainer's license scan.",
          defenseArgument:
            "SPDX dependency audit (S-04) confirms clean MIT licensing across the root package, all 14 official adapters, and 68 transitive dependencies.",
          rulingSummary:
            "Licensing claim is fully verified for the official distribution with zero copyleft contamination.",
          supportingSourceIds: ["S-04"],
          contradictingSourceIds: [],
          recommendedAction:
            "Approve core + official adapters for internal engineering registry; require license check on external community plugins.",
        },
      ],
      reasoningTrace:
        "Stage 2 (Nemotron 3 Nano) extracted 3 security & licensing claims from repository metadata. Stage 3 (Nemotron 3 Super 120B) verified MIT license hygiene via deps.dev (S-04) while flagging fail-open sandbox fallback in sandbox.ts (S-01) and opt-out telemetry in Issue #1842 (S-03). Resulting score: 67/100 (CAUTION — safe to adopt with strict hardening flags).",
      stages: {
        tavily: {
          stage: "tavily",
          label: "Web Reconnaissance",
          provider: "Tavily Search API",
          modelOrTool: "advanced-search",
          status: "simulated",
          latencyMs: 640,
          itemCount: 4,
          note: "Retrieved GitHub source files, GHSA advisory, issue tracker, and SPDX report",
        },
        nemotron_nano: {
          stage: "nemotron_nano",
          label: "Fast Claim Triage",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
          status: "simulated",
          latencyMs: 365,
          tokensPerSec: 404.2,
          promptTokens: 610,
          completionTokens: 148,
          itemCount: 3,
          note: "Extracted 3 verifiable supply-chain & security assertions",
        },
        nemotron_super: {
          stage: "nemotron_super",
          label: "Adversarial Cross-Exam",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/nemotron-3-super-120b-a12b",
          status: "simulated",
          latencyMs: 1890,
          tokensPerSec: 129.8,
          promptTokens: 1620,
          completionTokens: 540,
          itemCount: 3,
          note: "Audited 3 claims (1 corroborated, 1 contested, 1 refuted)",
        },
        composio: {
          stage: "composio",
          label: "Action Dispatch Ready",
          provider: "Composio Tool Router",
          modelOrTool: "GITHUB / NOTION / SLACK",
          status: "simulated",
          latencyMs: 42,
          itemCount: 3,
          note: "Prepared hardening checklist payloads for GitHub Issue, Notion, and Slack",
        },
      },
    }),
  },
  {
    id: "sovereign-gpu-rfp",
    shortLabel: "GPU cloud RFP check",
    target: "Nebius AI Cloud + NVIDIA Nemotron 3 Token Factory Stack",
    entityType: "vendor-rfp",
    claimsContext:
      "Claims OpenAI-compatible serverless inference for NVIDIA Nemotron 3 hybrid MoE models, dedicated NVIDIA GPU cluster availability with InfiniBand networking, and European/US regional deployment options.",
    summaryHint: "Validates real infrastructure architecture, API compatibility, and MoE model lineup.",
    demoDossier: createPresetDossier({
      caseId: "ARB-2027-0420",
      target: "Nebius AI Cloud + NVIDIA Nemotron 3 Token Factory Stack",
      entityType: "vendor-rfp",
      createdAt: "2026-12-21T01:33:00Z",
      executionMode: "demo",
      overallVerdict: "CLEARED",
      integrityScore: 91,
      executiveSummary:
        "Independent technical documentation confirms that Nebius Token Factory exposes an OpenAI-compatible REST endpoint hosting NVIDIA's Nemotron 3 Nano (30B-A3B) and Nemotron 3 Super (120B-A12B) hybrid MoE models, backed by Nebius AI Cloud InfiniBand GPU clusters across EU and US regions.",
      keyRedFlag:
        "No critical red flags observed; verify regional endpoint quota limits and per-model rate caps prior to high-concurrency production load.",
      riskDimensions: {
        technical: 94,
        security: 88,
        licensing: 92,
        transparency: 90,
      },
      sources: [
        {
          id: "S-01",
          title: "Nebius Token Factory API Reference — OpenAI SDK Compatibility",
          url: "https://docs.nebius.com/token-factory/api-reference",
          domain: "nebius.com",
          publishedDate: "2026-12-01",
          snippet:
            "Exposes standard /v1/chat/completions endpoint at api.tokenfactory.nebius.com/v1 with Bearer auth, streaming SSE, and structured JSON output support.",
          credibilityTier: "technical",
          relevanceScore: 98,
        },
        {
          id: "S-02",
          title: "NVIDIA Nemotron 3 Hybrid MoE Architecture Overview (Nano & Super)",
          url: "https://developer.nvidia.com/nemotron",
          domain: "nvidia.com",
          publishedDate: "2026-11-25",
          snippet:
            "Nemotron 3 combines hybrid Mamba-Transformer layers with sparse Mixture-of-Experts routing, activating 3B parameters in Nano (30B total) and 12B in Super (120B total) for fast reasoning.",
          credibilityTier: "technical",
          relevanceScore: 97,
        },
        {
          id: "S-03",
          title: "Nebius AI Cloud Architecture — InfiniBand Interconnect & Regions",
          url: "https://nebius.com/cloud-ai-infrastructure",
          domain: "nebius.com",
          publishedDate: "2026-11-14",
          snippet:
            "Purpose-built AI data centers in Europe (Finland, France) and US Central operating NVIDIA H200/Blackwell clusters connected over 3.2 Tbps Quantum-2 InfiniBand.",
          credibilityTier: "technical",
          relevanceScore: 94,
        },
      ],
      claims: [
        {
          id: "C-01",
          category: "Architecture",
          claim: "Drop-in OpenAI-compatible inference API hosting NVIDIA Nemotron 3 Nano & Super.",
          verdict: "CORROBORATED",
          confidence: 96,
          prosecutorArgument:
            "Model ID casing varies slightly across third-party SDK routers; teams should pin exact Nebius catalog identifiers.",
          defenseArgument:
            "Official Nebius Token Factory docs (S-01) and NVIDIA Nemotron specs (S-02) verify standard /v1/chat/completions compatibility with both 30B-A3B Nano and 120B-A12B Super MoE weights.",
          rulingSummary:
            "Verified drop-in API compatibility enabling multi-tier model routing with zero vendor lock-in.",
          supportingSourceIds: ["S-01", "S-02"],
          contradictingSourceIds: [],
          recommendedAction:
            "Route fast claim extraction to Nemotron 3 Nano and adversarial synthesis to Nemotron 3 Super with automated telemetry logging.",
        },
        {
          id: "C-02",
          category: "Benchmarks",
          claim: "Hybrid MoE architecture activates a fraction of parameters per token for low-latency reasoning.",
          verdict: "CORROBORATED",
          confidence: 94,
          prosecutorArgument:
            "Total memory footprint still requires multi-GPU VRAM capacity when self-hosting 120B Super weights.",
          defenseArgument:
            "NVIDIA architecture documentation (S-02) confirms 3B active / 30B total (Nano) and 12B active / 120B total (Super), cutting inference FLOPs substantially on Token Factory.",
          rulingSummary:
            "Sparse MoE activation economics are architecturally sound and well-suited for serverless Token Factory hosting.",
          supportingSourceIds: ["S-02"],
          contradictingSourceIds: [],
          recommendedAction:
            "Track tokens/sec and TTFT across both tiers in production dashboards to tune routing thresholds.",
        },
        {
          id: "C-03",
          category: "Commercial",
          claim: "Supports both European and US GPU cloud deployment zones over InfiniBand.",
          verdict: "CORROBORATED",
          confidence: 89,
          prosecutorArgument:
            "Specific GPU SKU availability can fluctuate per availability zone during peak training demand.",
          defenseArgument:
            "Infrastructure specifications (S-03) document active clusters in Finland, France, and US Central with Quantum-2 InfiniBand fabrics.",
          rulingSummary:
            "Multi-region footprint verified for both sovereign EU and low-latency US workloads.",
          supportingSourceIds: ["S-03"],
          contradictingSourceIds: [],
          recommendedAction:
            "Select regional endpoint (us-central1 vs EU) matching your data residency policy in the API configuration drawer.",
        },
      ],
      reasoningTrace:
        "Stage 2 (Nemotron 3 Nano) extracted 3 infrastructure & compatibility claims. Stage 3 (Nemotron 3 Super 120B) corroborated all 3 claims against official Nebius Token Factory and NVIDIA Nemotron documentation, noting only minor operational caveats around exact model string pinning and regional quota planning. Final Integrity Index: 91/100 (CLEARED).",
      stages: {
        tavily: {
          stage: "tavily",
          label: "Web Reconnaissance",
          provider: "Tavily Search API",
          modelOrTool: "advanced-search",
          status: "simulated",
          latencyMs: 590,
          itemCount: 3,
          note: "Verified 3 primary Nebius & NVIDIA engineering documentation sources",
        },
        nemotron_nano: {
          stage: "nemotron_nano",
          label: "Fast Claim Triage",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
          status: "simulated",
          latencyMs: 340,
          tokensPerSec: 418.6,
          promptTokens: 540,
          completionTokens: 142,
          itemCount: 3,
          note: "Extracted 3 architectural & deployment assertions",
        },
        nemotron_super: {
          stage: "nemotron_super",
          label: "Adversarial Cross-Exam",
          provider: "Nebius Token Factory",
          modelOrTool: "nvidia/nemotron-3-super-120b-a12b",
          status: "simulated",
          latencyMs: 1620,
          tokensPerSec: 134.2,
          promptTokens: 1420,
          completionTokens: 485,
          itemCount: 3,
          note: "All 3 claims corroborated with minor operational caveats",
        },
        composio: {
          stage: "composio",
          label: "Action Dispatch Ready",
          provider: "Composio Tool Router",
          modelOrTool: "GITHUB / NOTION / SLACK",
          status: "simulated",
          latencyMs: 38,
          itemCount: 3,
          note: "Compiled clearance brief payloads for procurement sign-off",
        },
      },
    }),
  },
];

export function buildDynamicDemoDossier(
  target: string,
  entityType: EntityType,
  claimsContext?: string
): DossierReport {
  const cleanTarget = target.trim() || "Target Subject";
  const slug = cleanTarget
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32) || "entity";

  const base: Omit<DossierReport, "dispatchDrafts"> = {
    caseId: `ARB-2027-${Math.floor(1000 + Math.random() * 8999)}`,
    target: cleanTarget,
    entityType,
    createdAt: new Date().toISOString(),
    executionMode: "demo" as const,
    overallVerdict: "CAUTION" as const,
    integrityScore: 63,
    executiveSummary: `Simulated due-diligence pass for "${cleanTarget}". Connect a Nebius Token Factory API key and Tavily API key in Settings to execute live multi-tier NVIDIA Nemotron 3 Nano + Super 120B cross-examination over real-time web evidence.`,
    keyRedFlag:
      "Running in Guided Simulation Mode — live web verification and real-time Nebius Token Factory inference have not yet been executed for this custom subject.",
    riskDimensions: {
      technical: 68,
      security: 59,
      licensing: 64,
      transparency: 60,
    },
    sources: [
      {
        id: "S-01",
        title: `${cleanTarget} — Official Technical Overview (Simulated Index)`,
        url: `https://docs.${slug}.example/overview`,
        domain: `docs.${slug}.example`,
        publishedDate: "2026-12-10",
        snippet:
          claimsContext?.trim() ||
          `Primary technical assertions submitted for ${cleanTarget} require independent benchmark reproduction and security boundary verification.`,
        credibilityTier: "technical" as const,
        relevanceScore: 91,
      },
      {
        id: "S-02",
        title: `Independent Community & Security Audit Notes — ${cleanTarget}`,
        url: `https://github.com/security-audits/${slug}-review`,
        domain: "github.com",
        publishedDate: "2026-12-15",
        snippet:
          "Independent reviewers flag missing reproducible evaluation scripts and recommend validating license boundaries and data retention clauses before production rollout.",
        credibilityTier: "primary" as const,
        relevanceScore: 86,
      },
      {
        id: "S-03",
        title: `Third-Party Benchmark & Compliance Registry Entry`,
        url: `https://registry.audits.example/entities/${slug}`,
        domain: "registry.audits.example",
        publishedDate: "2026-11-28",
        snippet:
          "Public attestations cover baseline operational controls; full independent penetration test artifacts are available only under NDA.",
        credibilityTier: "press" as const,
        relevanceScore: 79,
      },
    ],
    claims: [
      {
        id: "C-01",
        category: "Benchmarks" as const,
        claim: claimsContext?.trim()
          ? `Primary user-submitted claim: "${claimsContext.trim().slice(0, 140)}"`
          : `${cleanTarget} delivers production-grade performance under stated workload claims.`,
        verdict: "CONTESTED" as const,
        confidence: 74,
        prosecutorArgument:
          "No third-party reproducible benchmark harness was independently verified during this simulated pass; vendor numbers often omit tail latency and concurrency limits.",
        defenseArgument:
          "Stated architecture aligns with current industry patterns when evaluated under nominal batch conditions.",
        rulingSummary:
          "Requires live Tavily web retrieval + Nemotron 3 Super 120B audit with an active Nebius API key for ground-truth ruling.",
        supportingSourceIds: ["S-01"],
        contradictingSourceIds: ["S-02"],
        recommendedAction:
          "Add NEBIUS_API_KEY and TAVILY_API_KEY in API Settings to run a live grounded audit on this exact target.",
      },
      {
        id: "C-02",
        category: "Security" as const,
        claim: `${cleanTarget} maintains transparent security posture and enterprise data isolation.`,
        verdict: "CONTESTED" as const,
        confidence: 69,
        prosecutorArgument:
          "Public compliance documentation lacks recent penetration test summaries and explicit subprocess isolation guarantees (S-02, S-03).",
        defenseArgument:
          "Vendor offers standard NDA-gated security artifacts and baseline operational attestations.",
        rulingSummary:
          "Evidence is incomplete in public indices; escalate to security team for direct SOC 2 / architecture review.",
        supportingSourceIds: ["S-03"],
        contradictingSourceIds: ["S-02"],
        recommendedAction:
          "Dispatch the generated GitHub Issue or Slack alert via Composio to request vendor security packet.",
      },
      {
        id: "C-03",
        category: "Licensing" as const,
        claim: `Commercial adoption terms and transitive dependencies for ${cleanTarget} carry no hidden restrictions.`,
        verdict: "CORROBORATED" as const,
        confidence: 78,
        prosecutorArgument:
          "Dual-licensed submodules or commercial cloud clauses can hide inside repository sub-paths.",
        defenseArgument:
          "Initial metadata indicates standard commercial-friendly licensing without immediate copyleft flags.",
        rulingSummary:
          "Provisionally cleared subject to live SPDX license scan and repository LICENSE verification.",
        supportingSourceIds: ["S-01"],
        contradictingSourceIds: [],
        recommendedAction:
          "Confirm root and submodule LICENSE files before merging into production pipelines.",
      },
    ],
    reasoningTrace:
      "Simulated execution trace: connect NEBIUS_API_KEY to invoke nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B and nvidia/nemotron-3-super-120b-a12b directly on Nebius Token Factory.",
    stages: {
      tavily: {
        stage: "tavily",
        label: "Web Reconnaissance",
        provider: "Tavily Search API",
        modelOrTool: "simulated-index",
        status: "simulated" as const,
        latencyMs: 610,
        itemCount: 3,
        note: "Simulated reconnaissance (add TAVILY_API_KEY for live web search)",
      },
      nemotron_nano: {
        stage: "nemotron_nano",
        label: "Fast Claim Triage",
        provider: "Nebius Token Factory",
        modelOrTool: "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
        status: "simulated" as const,
        latencyMs: 390,
        tokensPerSec: 396.0,
        promptTokens: 520,
        completionTokens: 154,
        itemCount: 3,
        note: "Simulated Nemotron 3 Nano triage (add NEBIUS_API_KEY for live inference)",
      },
      nemotron_super: {
        stage: "nemotron_super",
        label: "Adversarial Cross-Exam",
        provider: "Nebius Token Factory",
        modelOrTool: "nvidia/nemotron-3-super-120b-a12b",
        status: "simulated" as const,
        latencyMs: 1780,
        tokensPerSec: 126.5,
        promptTokens: 1380,
        completionTokens: 492,
        itemCount: 3,
        note: "Simulated Nemotron 3 Super 120B cross-examination",
      },
      composio: {
        stage: "composio",
        label: "Action Dispatch Ready",
        provider: "Composio Tool Router",
        modelOrTool: "GITHUB / NOTION / SLACK",
        status: "simulated" as const,
        latencyMs: 40,
        itemCount: 3,
        note: "Outbound dossier payloads compiled for Composio dispatch",
      },
    },
  };

  return createPresetDossier(base);
}
