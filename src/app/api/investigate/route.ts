import { NextRequest } from "next/server";
import { z } from "zod";
import { buildDispatchDrafts } from "@/lib/composio";
import {
  DEFAULT_NANO_MODEL,
  DEFAULT_NEBIUS_BASE_URL,
  DEFAULT_SUPER_MODEL,
  runNemotronNanoExtraction,
  runNemotronSuperAudit,
} from "@/lib/nebius";
import { CASE_PRESETS } from "@/lib/presets";
import {
  getLocalizedDynamicDemoDossier,
  getLocalizedPresetDossier,
} from "@/lib/presets-zh";
import { runTavilyReconnaissance } from "@/lib/tavily";
import type {
  DossierReport,
  ExecutionMode,
  PipelineStageKey,
  SourceEvidence,
  StageTelemetry,
  StreamEvent,
} from "@/lib/types";

export const maxDuration = 60;

const requestSchema = z.object({
  target: z.string().trim().min(2, "Please provide a company, repo, or claim to investigate.").max(240),
  entityType: z.enum(["ai-startup", "open-source-repo", "vendor-rfp", "research-claim"]).default("ai-startup"),
  claimsContext: z.string().max(1800).optional(),
  presetId: z.string().optional(),
  locale: z.enum(["en", "zh-TW"]).default("en"),
  forceDemo: z.boolean().optional(),
  runtimeConfig: z
    .object({
      nebiusApiKey: z.string().optional(),
      nebiusBaseUrl: z.string().optional(),
      nanoModel: z.string().optional(),
      superModel: z.string().optional(),
      tavilyApiKey: z.string().optional(),
      composioApiKey: z.string().optional(),
    })
    .optional(),
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Invalid investigation request." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const nebiusApiKey = input.forceDemo
    ? ""
    : input.runtimeConfig?.nebiusApiKey?.trim() || process.env.NEBIUS_API_KEY || "";
  const tavilyApiKey = input.forceDemo
    ? ""
    : input.runtimeConfig?.tavilyApiKey?.trim() || process.env.TAVILY_API_KEY || "";
  const nebiusBaseUrl = input.runtimeConfig?.nebiusBaseUrl?.trim() || DEFAULT_NEBIUS_BASE_URL;
  const nanoModel = input.runtimeConfig?.nanoModel?.trim() || DEFAULT_NANO_MODEL;
  const superModel = input.runtimeConfig?.superModel?.trim() || DEFAULT_SUPER_MODEL;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      try {
        const matchedPreset =
          CASE_PRESETS.find((p) => p.id === input.presetId) ||
          CASE_PRESETS.find((p) => p.target.toLowerCase() === input.target.toLowerCase());

        // Demo / Simulation path when Nebius API key is not configured or forceDemo is toggled
        if (!nebiusApiKey) {
          const dossier = matchedPreset
            ? {
                ...getLocalizedPresetDossier(matchedPreset.id, input.locale),
                createdAt: new Date().toISOString(),
              }
            : getLocalizedDynamicDemoDossier(
                input.target,
                input.entityType,
                input.claimsContext,
                input.locale
              );

          // Stage 1: Tavily
          send({
            type: "stage",
            stage: {
              ...dossier.stages.tavily,
              status: "running",
              latencyMs: 0,
              note: tavilyApiKey
                ? "Querying Tavily live web search..."
                : "Running guided reconnaissance index...",
            },
          });

          let activeSources: SourceEvidence[] = dossier.sources;
          let tavilyStage: StageTelemetry = dossier.stages.tavily;

          if (tavilyApiKey) {
            try {
              const liveTavily = await runTavilyReconnaissance({
                apiKey: tavilyApiKey,
                target: input.target,
                entityType: input.entityType,
                claimsContext: input.claimsContext,
              });
              if (liveTavily.sources.length > 0) {
                activeSources = liveTavily.sources;
                tavilyStage = {
                  stage: "tavily",
                  label: "Web Reconnaissance",
                  provider: "Tavily Search API",
                  modelOrTool: "advanced-search",
                  status: "completed",
                  latencyMs: liveTavily.latencyMs,
                  itemCount: liveTavily.sources.length,
                  note: `Retrieved ${liveTavily.sources.length} live web sources across ${liveTavily.queriesRun.length} queries`,
                };
              }
            } catch {
              // Keep preset demo sources if live Tavily fails in hybrid-demo mode
              await sleep(420);
            }
          } else {
            await sleep(480);
          }

          send({ type: "sources", sources: activeSources });
          send({ type: "stage", stage: tavilyStage });

          // Stage 2: Nemotron Nano
          send({
            type: "stage",
            stage: {
              ...dossier.stages.nemotron_nano,
              modelOrTool: nanoModel,
              status: "running",
              latencyMs: 0,
              note: "Extracting atomic falsifiable claims with Nemotron 3 Nano...",
            },
          });
          await sleep(420);
          send({
            type: "claims_extracted",
            claims: dossier.claims.map((c) => ({
              id: c.id,
              category: c.category,
              claim: c.claim,
            })),
          });
          send({
            type: "stage",
            stage: { ...dossier.stages.nemotron_nano, modelOrTool: nanoModel },
          });

          // Stage 3: Nemotron Super 120B
          send({
            type: "stage",
            stage: {
              ...dossier.stages.nemotron_super,
              modelOrTool: superModel,
              status: "running",
              latencyMs: 0,
              note: "Running adversarial Red-Team vs Defense audit on Nemotron 3 Super 120B...",
            },
          });
          await sleep(620);
          send({
            type: "stage",
            stage: { ...dossier.stages.nemotron_super, modelOrTool: superModel },
          });

          // Stage 4: Composio
          send({
            type: "stage",
            stage: {
              ...dossier.stages.composio,
              status: "running",
              latencyMs: 0,
              note: "Compiling GitHub, Notion, and Slack outbound briefs...",
            },
          });
          await sleep(240);
          send({ type: "stage", stage: dossier.stages.composio });

          const finalReport: DossierReport = {
            ...dossier,
            executionMode: tavilyApiKey ? "hybrid" : "demo",
            sources: activeSources,
            stages: {
              ...dossier.stages,
              tavily: tavilyStage,
              nemotron_nano: { ...dossier.stages.nemotron_nano, modelOrTool: nanoModel },
              nemotron_super: { ...dossier.stages.nemotron_super, modelOrTool: superModel },
            },
            dispatchDrafts: buildDispatchDrafts({
              ...dossier,
              sources: activeSources,
            }),
          };

          send({ type: "complete", report: finalReport });
          controller.close();
          return;
        }

        // LIVE NEBIUS TOKEN FACTORY PIPELINE
        const stages: Record<PipelineStageKey, StageTelemetry> = {
          tavily: {
            stage: "tavily",
            label: "Web Reconnaissance",
            provider: "Tavily Search API",
            modelOrTool: tavilyApiKey ? "advanced-search" : "context-grounding",
            status: "running",
            latencyMs: 0,
            note: tavilyApiKey
              ? "Querying Tavily live web search across technical & risk channels..."
              : "No Tavily key set; grounding Nemotron audit on submitted brief...",
          },
          nemotron_nano: {
            stage: "nemotron_nano",
            label: "Fast Claim Triage",
            provider: "Nebius Token Factory",
            modelOrTool: nanoModel,
            status: "idle",
            latencyMs: 0,
            note: "Awaiting reconnaissance context",
          },
          nemotron_super: {
            stage: "nemotron_super",
            label: "Adversarial Cross-Exam",
            provider: "Nebius Token Factory",
            modelOrTool: superModel,
            status: "idle",
            latencyMs: 0,
            note: "Awaiting extracted claims",
          },
          composio: {
            stage: "composio",
            label: "Action Dispatch Ready",
            provider: "Composio Tool Router",
            modelOrTool: "GITHUB / NOTION / SLACK",
            status: "idle",
            latencyMs: 0,
            note: "Awaiting final dossier",
          },
        };

        send({ type: "stage", stage: stages.tavily });

        let sources: SourceEvidence[] = [];
        let executionMode: ExecutionMode = "live";

        if (tavilyApiKey) {
          const recon = await runTavilyReconnaissance({
            apiKey: tavilyApiKey,
            target: input.target,
            entityType: input.entityType,
            claimsContext: input.claimsContext,
          });
          sources = recon.sources;
          stages.tavily = {
            ...stages.tavily,
            status: "completed",
            latencyMs: recon.latencyMs,
            itemCount: sources.length,
            note: `Retrieved ${sources.length} live web sources across ${recon.queriesRun.length} queries`,
          };
        } else {
          executionMode = "hybrid";
          sources = matchedPreset
            ? matchedPreset.demoDossier.sources
            : [
                {
                  id: "S-01",
                  title: `Submitted Investigation Brief — ${input.target}`,
                  url: "https://arbiter.local/submitted-brief",
                  domain: "submitted-brief",
                  publishedDate: new Date().toISOString().slice(0, 10),
                  snippet:
                    input.claimsContext?.trim() ||
                    `Target entity "${input.target}" submitted directly for NVIDIA Nemotron adversarial analysis. Connect TAVILY_API_KEY to augment with live web sources.`,
                  credibilityTier: "primary",
                  relevanceScore: 95,
                },
              ];
          stages.tavily = {
            ...stages.tavily,
            status: "simulated",
            latencyMs: 12,
            itemCount: sources.length,
            note: "Using submitted brief / baseline index (add TAVILY_API_KEY for live web search)",
          };
        }

        send({ type: "sources", sources });
        send({ type: "stage", stage: stages.tavily });

        // Stage 2: NVIDIA Nemotron 3 Nano via Nebius Token Factory
        stages.nemotron_nano = {
          ...stages.nemotron_nano,
          status: "running",
          note: `Calling ${nanoModel} on Nebius Token Factory...`,
        };
        send({ type: "stage", stage: stages.nemotron_nano });

        const nanoResult = await runNemotronNanoExtraction({
          apiKey: nebiusApiKey,
          baseUrl: nebiusBaseUrl,
          model: nanoModel,
          target: input.target,
          entityType: input.entityType,
          claimsContext: input.claimsContext,
          initialSources: sources,
          locale: input.locale,
        });

        stages.nemotron_nano = {
          ...stages.nemotron_nano,
          modelOrTool: nanoResult.modelUsed,
          status: "completed",
          latencyMs: nanoResult.latencyMs,
          tokensPerSec: nanoResult.tokensPerSec,
          promptTokens: nanoResult.promptTokens,
          completionTokens: nanoResult.completionTokens,
          itemCount: nanoResult.data.claims.length,
          note: `Extracted ${nanoResult.data.claims.length} atomic claims at ${nanoResult.tokensPerSec} tok/s`,
        };
        send({ type: "claims_extracted", claims: nanoResult.data.claims });
        send({ type: "stage", stage: stages.nemotron_nano });

        // Stage 3: NVIDIA Nemotron 3 Super 120B via Nebius Token Factory
        stages.nemotron_super = {
          ...stages.nemotron_super,
          status: "running",
          note: `Running adversarial Red-Team vs Defense audit on ${superModel}...`,
        };
        send({ type: "stage", stage: stages.nemotron_super });

        const superResult = await runNemotronSuperAudit({
          apiKey: nebiusApiKey,
          baseUrl: nebiusBaseUrl,
          model: superModel,
          target: input.target,
          entityType: input.entityType,
          extractedClaims: nanoResult.data.claims,
          sources,
          locale: input.locale,
        });

        stages.nemotron_super = {
          ...stages.nemotron_super,
          modelOrTool: superResult.modelUsed,
          status: "completed",
          latencyMs: superResult.latencyMs,
          tokensPerSec: superResult.tokensPerSec,
          promptTokens: superResult.promptTokens,
          completionTokens: superResult.completionTokens,
          itemCount: superResult.data.claims.length,
          note: `Cross-examined ${superResult.data.claims.length} claims at ${superResult.tokensPerSec} tok/s`,
        };
        send({ type: "stage", stage: stages.nemotron_super });

        // Stage 4: Composio Action Packaging
        const stage4Start = performance.now();
        const caseId = `ARB-2027-${Math.floor(1000 + Math.random() * 8999)}`;
        const draftInput = {
          caseId,
          target: input.target,
          overallVerdict: superResult.data.overallVerdict,
          integrityScore: superResult.data.integrityScore,
          executiveSummary: superResult.data.executiveSummary,
          keyRedFlag: superResult.data.keyRedFlag,
          claims: superResult.data.claims,
          sources,
        };
        const dispatchDrafts = buildDispatchDrafts(draftInput);
        stages.composio = {
          ...stages.composio,
          status:
            input.runtimeConfig?.composioApiKey || process.env.COMPOSIO_API_KEY
              ? "completed"
              : "simulated",
          latencyMs: Math.max(1, Math.round(performance.now() - stage4Start)),
          itemCount: 3,
          note: "Compiled 3 outbound payloads ready for Composio execution",
        };
        send({ type: "stage", stage: stages.composio });

        const combinedTrace = [
          nanoResult.reasoningTrace ? `[Nemotron Nano]\n${nanoResult.reasoningTrace}` : "",
          superResult.reasoningTrace ? `[Nemotron Super 120B]\n${superResult.reasoningTrace}` : "",
        ]
          .filter(Boolean)
          .join("\n\n---\n\n");

        const report: DossierReport = {
          caseId,
          target: input.target,
          entityType: input.entityType,
          createdAt: new Date().toISOString(),
          executionMode,
          overallVerdict: superResult.data.overallVerdict,
          integrityScore: superResult.data.integrityScore,
          executiveSummary: superResult.data.executiveSummary,
          keyRedFlag: superResult.data.keyRedFlag,
          riskDimensions: superResult.data.riskDimensions,
          claims: superResult.data.claims,
          sources,
          reasoningTrace: combinedTrace || undefined,
          stages,
          dispatchDrafts,
        };

        send({ type: "complete", report });
        controller.close();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unexpected error while executing investigation pipeline.";
        send({ type: "error", message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
