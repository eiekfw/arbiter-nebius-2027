"use client";

import { AlertTriangle, CheckCircle2, FileWarning, Scale } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { ClaimAudit, DossierReport, VerdictStatus } from "@/lib/types";

interface ClaimLedgerProps {
  report: DossierReport;
  selectedClaimId: string;
  filterVerdict: "ALL" | VerdictStatus;
  dict: Dictionary;
  onFilterChange: (next: "ALL" | VerdictStatus) => void;
  onSelectClaim: (id: string) => void;
}

export function verdictStyles(verdict: VerdictStatus) {
  switch (verdict) {
    case "CORROBORATED":
      return {
        pill: "border-[#a6dcd0] bg-[#e6f5f1] text-[#0a6b58]",
        bar: "bg-[#0a6b58]",
      };
    case "CONTESTED":
      return {
        pill: "border-[#f1cb88] bg-[#fef4e2] text-[#945200]",
        bar: "bg-[#945200]",
      };
    case "REFUTED":
      return {
        pill: "border-[#efafc0] bg-[#fcebef] text-[#b41736]",
        bar: "bg-[#b41736]",
      };
  }
}

function overallStampColor(verdict: DossierReport["overallVerdict"]) {
  if (verdict === "CLEARED") return "text-[#0a6b58] bg-[#e6f5f1]";
  if (verdict === "CAUTION") return "text-[#945200] bg-[#fef4e2]";
  return "text-[#b41736] bg-[#fcebef]";
}

export function ClaimLedger({
  report,
  selectedClaimId,
  filterVerdict,
  dict,
  onFilterChange,
  onSelectClaim,
}: ClaimLedgerProps) {
  const counts = {
    ALL: report.claims.length,
    CORROBORATED: report.claims.filter((c) => c.verdict === "CORROBORATED").length,
    CONTESTED: report.claims.filter((c) => c.verdict === "CONTESTED").length,
    REFUTED: report.claims.filter((c) => c.verdict === "REFUTED").length,
  };

  const visibleClaims =
    filterVerdict === "ALL"
      ? report.claims
      : report.claims.filter((c) => c.verdict === filterVerdict);

  const dimensions: Array<{ key: keyof DossierReport["riskDimensions"]; label: string }> = [
    { key: "technical", label: dict.dimTechnical },
    { key: "security", label: dict.dimSecurity },
    { key: "licensing", label: dict.dimLicensing },
    { key: "transparency", label: dict.dimTransparency },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Master Dossier Header & Executive Verdict Sheet */}
      <article className="dossier-sheet rounded-[5px] p-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-hairline)] pb-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
              <span className="font-mono font-medium text-[var(--ink-primary)]">
                {report.caseId}
              </span>
              <span className="rounded-[3px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-2 py-0.5">
                {report.executionMode === "live"
                  ? dict.modeLive
                  : report.executionMode === "hybrid"
                    ? dict.modeHybrid
                    : dict.modeDemo}
              </span>
              <span className="text-[var(--ink-tertiary)]">
                {report.sources.length} {dict.sourcesIndexed}
              </span>
            </div>

            <h1 className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[28px]">
              {report.target}
            </h1>
            <p className="mt-2.5 max-w-[66ch] font-serif text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
              {report.executiveSummary}
            </p>
          </div>

          {/* Physical Stamp Seal + Integrity Index */}
          <div className="flex shrink-0 flex-row items-center gap-4 sm:flex-col sm:items-end">
            <div
              className={`verdict-seal rounded-[3px] px-3.5 py-1.5 text-center font-mono text-xs ${overallStampColor(
                report.overallVerdict
              )}`}
            >
              {dict.overallVerdicts[report.overallVerdict]}
            </div>
            <div className="text-right">
              <div className="text-xs text-[var(--ink-tertiary)]">{dict.integrityIndex}</div>
              <div className="font-mono text-3xl font-semibold tabular-nums-strict text-[var(--ink-primary)]">
                {report.integrityScore}
                <span className="text-sm font-normal text-[var(--ink-tertiary)]">/100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Red Flag Callout */}
        <div
          className={`mt-4 flex items-start gap-2.5 rounded-[4px] border px-3.5 py-2.5 text-sm ${
            report.overallVerdict === "CLEARED"
              ? "border-[#b7e2d6] bg-[#f3fbf8] text-[#0b5647]"
              : "border-[#efafc0] bg-[#fdf4f6] text-[#88132a]"
          }`}
        >
          {report.overallVerdict === "CLEARED" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <div>
            <span className="font-semibold">
              {report.overallVerdict === "CLEARED"
                ? `${dict.clearanceNoteLabel} `
                : `${dict.keyRedFlagLabel} `}
            </span>
            <span>{report.keyRedFlag}</span>
          </div>
        </div>

        {/* 4-Dimension Integrity Breakdown */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--rule-hairline)] pt-4 sm:grid-cols-4">
          {dimensions.map((dim) => {
            const val = report.riskDimensions[dim.key];
            const barColor =
              val >= 75 ? "bg-[#0a6b58]" : val >= 50 ? "bg-[#945200]" : "bg-[#b41736]";
            return (
              <div key={dim.key}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">{dim.label}</span>
                  <span className="font-mono font-semibold tabular-nums-strict text-[var(--ink-primary)]">
                    {val}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e2e9f1]">
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${barColor}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* Claim Ledger Table / Interactive Rows */}
      <section aria-label={dict.claimLedgerTitle} className="dossier-sheet rounded-[5px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Scale className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.claimLedgerTitle}
            </h2>
            <span className="text-xs text-[var(--ink-tertiary)]">{dict.claimLedgerHint}</span>
          </div>

          <div
            role="group"
            aria-label="Filter claims by verdict"
            className="no-print flex flex-wrap items-center gap-1.5"
          >
            {(["ALL", "REFUTED", "CONTESTED", "CORROBORATED"] as const).map((status) => {
              const active = filterVerdict === status;
              const label =
                status === "ALL"
                  ? `${dict.filterAll} (${counts.ALL})`
                  : `${dict.verdicts[status]} (${counts[status]})`;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onFilterChange(status)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-[3px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--signal-cobalt)] bg-[var(--signal-cobalt)] text-white"
                      : "border-[var(--rule-hairline)] bg-white text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[var(--rule-hairline)]">
          {visibleClaims.length === 0 ? (
            <div className="flex items-center gap-2 p-6 text-sm text-[var(--ink-secondary)]">
              <FileWarning className="h-4 w-4 text-[var(--ink-tertiary)]" aria-hidden="true" />
              <span>{dict.noMatchingClaims}</span>
            </div>
          ) : (
            visibleClaims.map((claim: ClaimAudit) => {
              const isSelected = claim.id === selectedClaimId;
              const style = verdictStyles(claim.verdict);
              return (
                <button
                  key={claim.id}
                  type="button"
                  onClick={() => onSelectClaim(claim.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`group flex w-full cursor-pointer items-start gap-3.5 px-4 py-3.5 text-left transition-colors ${
                    isSelected
                      ? "bg-[#edf3fb] shadow-[inset_3px_0_0_#174986]"
                      : "bg-white hover:bg-[#f7fafd]"
                  }`}
                >
                  <div className="mt-0.5 flex flex-col items-start gap-1">
                    <span className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {claim.id}
                    </span>
                    <span className="text-[11px] text-[var(--ink-tertiary)]">
                      {dict.categories[claim.category]}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-[var(--ink-primary)]">
                      {claim.claim}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {claim.rulingSummary}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${style.pill}`}
                    >
                      {dict.verdicts[claim.verdict]}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums-strict text-[var(--ink-tertiary)]">
                      {claim.confidence}% {dict.confidenceShort}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Reasoning Trace Native Disclosure */}
      {report.reasoningTrace ? (
        <section className="dossier-sheet rounded-[5px] px-4 py-3">
          <details className="evidence-disclosure">
            <summary className="text-xs font-semibold text-[var(--ink-primary)]">
              {dict.reasoningTraceSummary}
            </summary>
            <pre className="mt-3 whitespace-pre-wrap rounded-[4px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] p-3 font-mono text-xs leading-relaxed text-[var(--ink-secondary)]">
              {report.reasoningTrace}
            </pre>
          </details>
        </section>
      ) : null}
    </div>
  );
}
