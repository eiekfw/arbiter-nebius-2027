"use client";

import {
  Activity,
  CheckCircle2,
  Cpu,
  Globe,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { PipelineStageKey, StageTelemetry } from "@/lib/types";

interface PipelineConduitProps {
  stages: Record<PipelineStageKey, StageTelemetry>;
  isRunning: boolean;
  dict: Dictionary;
}

const STAGE_ORDER: PipelineStageKey[] = [
  "tavily",
  "nemotron_nano",
  "nemotron_super",
  "composio",
];

function StageIcon({ stage }: { stage: PipelineStageKey }) {
  switch (stage) {
    case "tavily":
      return <Globe className="h-4 w-4" aria-hidden="true" />;
    case "nemotron_nano":
      return <Activity className="h-4 w-4" aria-hidden="true" />;
    case "nemotron_super":
      return <Cpu className="h-4 w-4" aria-hidden="true" />;
    case "composio":
      return <Send className="h-4 w-4" aria-hidden="true" />;
  }
}

function statusMeta(status: StageTelemetry["status"], dict: Dictionary) {
  switch (status) {
    case "completed":
      return {
        badge: dict.statusLive,
        badgeClass: "bg-[#e6f5f1] text-[#0a6b58] border-[#b7e2d6]",
      };
    case "simulated":
      return {
        badge: dict.statusSimulated,
        badgeClass: "bg-[#e8f0fa] text-[#174986] border-[#c2d5ee]",
      };
    case "running":
      return {
        badge: dict.statusRunning,
        badgeClass: "bg-[#fef4e2] text-[#945200] border-[#f2d091]",
      };
    case "error":
      return {
        badge: dict.statusError,
        badgeClass: "bg-[#fcebef] text-[#b41736] border-[#f0bac5]",
      };
    default:
      return {
        badge: dict.statusStandby,
        badgeClass: "bg-[#f1f5f9] text-[#5d7388] border-[#cbd6e2]",
      };
  }
}

export function PipelineConduit({ stages, isRunning, dict }: PipelineConduitProps) {
  const nano = stages.nemotron_nano;
  const superStage = stages.nemotron_super;
  const nanoTps = nano.tokensPerSec ?? 0;
  const superTps = superStage.tokensPerSec ?? 0;
  const maxTps = Math.max(nanoTps, superTps, 1);
  const totalLatencyMs = STAGE_ORDER.reduce(
    (sum, key) => sum + (stages[key]?.latencyMs || 0),
    0
  );

  // Estimate latency saved by offloading Stage 2 triage to Nemotron 3 Nano (3B active) vs 120B Super
  const nanoTokens = nano.completionTokens ?? 150;
  const estimatedMonolithStage2Ms =
    superTps > 0 ? Math.round((nanoTokens / superTps) * 1000) : 0;
  const latencySavedMs =
    nano.latencyMs > 0 && estimatedMonolithStage2Ms > nano.latencyMs
      ? estimatedMonolithStage2Ms - nano.latencyMs
      : 0;

  return (
    <section
      aria-label="Multi-agent inference conduit"
      className="dossier-sheet rounded-[5px] overflow-hidden"
    >
      {/* Top schematic header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isRunning ? "bg-[#945200] conduit-active" : "bg-[#1e6f43]"
            }`}
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            {dict.conduitTitle}
          </h2>
          <span className="hidden rounded-[3px] border border-[#b9dec8] bg-[#e6f4ec] px-2 py-0.5 text-xs font-medium text-[#1e6f43] sm:inline-block">
            {dict.conduitBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)]">
          <span>
            {dict.endToEndLatency}{" "}
            <strong className="font-mono tabular-nums-strict text-[var(--ink-primary)]">
              {totalLatencyMs > 0 ? `${(totalLatencyMs / 1000).toFixed(2)}s` : "—"}
            </strong>
          </span>
          {nanoTps > 0 && superTps > 0 ? (
            <span className="hidden md:inline">
              {dict.nanoSpeedup}{" "}
              <strong className="font-mono tabular-nums-strict text-[#1e6f43]">
                {(nanoTps / Math.max(superTps, 1)).toFixed(1)}x tok/s
              </strong>
            </span>
          ) : null}
          {latencySavedMs > 0 ? (
            <span className="hidden items-center gap-1 lg:inline-flex">
              <Zap className="h-3.5 w-3.5 text-[#1e6f43]" aria-hidden="true" />
              <span>{dict.moeSavingsLabel}</span>
              <strong className="font-mono tabular-nums-strict text-[#1e6f43]">
                ~{latencySavedMs}ms
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {/* 4-Stage responsive schematic track (2x2 on tablet, 4-col on xl) */}
      <div className="grid grid-cols-1 divide-y divide-[var(--rule-hairline)] sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x">
        {STAGE_ORDER.map((key, index) => {
          const item = stages[key];
          const meta = statusMeta(item.status, dict);
          const isNvidiaTier = key === "nemotron_nano" || key === "nemotron_super";

          return (
            <div
              key={key}
              className={`relative flex min-w-0 flex-col justify-between gap-2.5 p-3.5 transition-colors sm:border-b sm:border-[var(--rule-hairline)] sm:odd:border-r xl:border-b-0 xl:odd:border-r-0 ${
                item.status === "running"
                  ? "bg-[#fffcf5]"
                  : isNvidiaTier
                    ? "bg-[#fafdfb]"
                    : "bg-white"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border ${
                        isNvidiaTier
                          ? "border-[#b9dec8] bg-[#e6f4ec] text-[#1e6f43]"
                          : "border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] text-[var(--signal-cobalt)]"
                      }`}
                    >
                      {item.status === "running" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : item.status === "error" ? (
                        <ShieldAlert className="h-3.5 w-3.5 text-[#b41736]" aria-hidden="true" />
                      ) : (
                        <StageIcon stage={key} />
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-medium text-[var(--ink-tertiary)]">
                      0{index + 1}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {dict.stageLabels[key]}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    {item.status === "completed" ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : null}
                    {meta.badge}
                  </span>
                </div>

                <p
                  className="mt-1.5 truncate font-mono text-[11px] text-[var(--ink-secondary)]"
                  title={item.modelOrTool}
                >
                  {item.modelOrTool}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {item.note}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-[var(--rule-hairline)] pt-2 text-[11px] text-[var(--ink-tertiary)]">
                <span>{item.provider}</span>
                <div className="flex items-center gap-2 font-mono tabular-nums-strict text-[var(--ink-primary)]">
                  {item.tokensPerSec ? <span>{item.tokensPerSec} tok/s</span> : null}
                  <span>{item.latencyMs > 0 ? `${item.latencyMs}ms` : "—"}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dual-Tier NVIDIA Nemotron Telemetry Comparison Strip */}
      {(nanoTps > 0 || superTps > 0) && (
        <div className="space-y-2 border-t border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-2.5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="flex min-w-[165px] items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
                <Sparkles className="h-3.5 w-3.5 text-[#1e6f43]" aria-hidden="true" />
                <span>Nemotron 3 Nano (3B/30B)</span>
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#dce5ef]">
                <div
                  className="h-full rounded-full bg-[#1e6f43] transition-[width] duration-500"
                  style={{ width: `${Math.max(12, Math.round((nanoTps / maxTps) * 100))}%` }}
                />
              </div>
              <span className="w-24 text-right font-mono text-xs tabular-nums-strict text-[var(--ink-primary)]">
                {nanoTps} tok/s
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex min-w-[165px] items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
                <Cpu className="h-3.5 w-3.5 text-[var(--signal-cobalt)]" aria-hidden="true" />
                <span>Nemotron 3 Super (12B/120B)</span>
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#dce5ef]">
                <div
                  className="h-full rounded-full bg-[var(--signal-cobalt)] transition-[width] duration-500"
                  style={{ width: `${Math.max(12, Math.round((superTps / maxTps) * 100))}%` }}
                />
              </div>
              <span className="w-24 text-right font-mono text-xs tabular-nums-strict text-[var(--ink-primary)]">
                {superTps} tok/s
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[var(--ink-tertiary)]">{dict.activeParamsNote}</p>
        </div>
      )}
    </section>
  );
}
