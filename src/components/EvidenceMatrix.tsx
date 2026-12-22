"use client";

import { ExternalLink, Grid3x3, Link2 } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { DossierReport } from "@/lib/types";
import { verdictStyles } from "./ClaimLedger";

interface EvidenceMatrixProps {
  report: DossierReport;
  selectedClaimId: string;
  dict: Dictionary;
  onSelectClaim: (id: string) => void;
}

export function EvidenceMatrix({
  report,
  selectedClaimId,
  dict,
  onSelectClaim,
}: EvidenceMatrixProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="dossier-sheet rounded-[5px] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Grid3x3 className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                {dict.matrixTitle}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">{dict.matrixSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-[#a6dcd0] bg-[#e6f5f1] font-mono text-[10px] font-bold text-[#0a6b58]">
                +
              </span>
              {dict.matrixSupports}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-[#efafc0] bg-[#fcebef] font-mono text-[10px] font-bold text-[#b41736]">
                !
              </span>
              {dict.matrixContradicts}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-[#f1cb88] bg-[#fef4e2] font-mono text-[10px] font-bold text-[#945200]">
                ±
              </span>
              {dict.matrixMixed}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--rule-hairline)] bg-[#f8fafc] text-[var(--ink-secondary)]">
                <th className="px-4 py-2.5 font-semibold">{dict.matrixClaimCol}</th>
                <th className="px-3 py-2.5 font-semibold">{dict.matrixVerdictCol}</th>
                {report.sources.map((src) => (
                  <th
                    key={src.id}
                    className="px-2.5 py-2.5 text-center font-mono text-[11px] font-semibold"
                    title={`${src.id}: ${src.title} (${src.domain})`}
                  >
                    <div>{src.id}</div>
                    <div className="max-w-[72px] truncate font-sans text-[10px] font-normal text-[var(--ink-tertiary)]">
                      {src.domain}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule-hairline)]">
              {report.claims.map((claim) => {
                const isSelected = claim.id === selectedClaimId;
                const vStyle = verdictStyles(claim.verdict);
                return (
                  <tr
                    key={claim.id}
                    onClick={() => onSelectClaim(claim.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#edf3fb] shadow-[inset_3px_0_0_#174986]"
                        : "bg-white hover:bg-[#f7fafd]"
                    }`}
                  >
                    <td className="max-w-[260px] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--ink-primary)]">
                          {claim.id}
                        </span>
                        <span className="text-[11px] text-[var(--ink-tertiary)]">
                          {dict.categories[claim.category]}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ink-primary)]">
                        {claim.claim}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${vStyle.pill}`}
                      >
                        {dict.verdicts[claim.verdict]}
                      </span>
                    </td>
                    {report.sources.map((src) => {
                      const supports = claim.supportingSourceIds.includes(src.id);
                      const contradicts = claim.contradictingSourceIds.includes(src.id);

                      let cellClass = "border-transparent bg-transparent text-[#b8c6d4]";
                      let symbol = "·";
                      let ariaLabel = dict.matrixNeutral;

                      if (supports && contradicts) {
                        cellClass = "border-[#f1cb88] bg-[#fef4e2] text-[#945200]";
                        symbol = "±";
                        ariaLabel = dict.matrixMixed;
                      } else if (contradicts) {
                        cellClass = "border-[#efafc0] bg-[#fcebef] text-[#b41736]";
                        symbol = "!";
                        ariaLabel = dict.matrixContradicts;
                      } else if (supports) {
                        cellClass = "border-[#a6dcd0] bg-[#e6f5f1] text-[#0a6b58]";
                        symbol = "+";
                        ariaLabel = dict.matrixSupports;
                      }

                      return (
                        <td key={src.id} className="px-2.5 py-3 text-center">
                          <span
                            title={`${claim.id} / ${src.id}: ${ariaLabel}`}
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-[3px] border font-mono text-xs font-bold ${cellClass}`}
                          >
                            {symbol}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-2 text-[11px] text-[var(--ink-tertiary)]">
          {dict.matrixClickHint}
        </div>
      </section>

      {/* Source Credibility Catalog */}
      <section className="dossier-sheet rounded-[5px] overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <Link2 className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            {dict.matrixSourceCatalog} ({report.sources.length})
          </h3>
        </div>

        <div className="divide-y divide-[var(--rule-hairline)]">
          {report.sources.map((src) => (
            <div
              key={src.id}
              className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--signal-cobalt)]">
                    {src.id}
                  </span>
                  <span className="rounded-[3px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]">
                    {src.credibilityTier}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-primary)]">
                    {src.title}
                  </span>
                </div>
                <p className="mt-1 font-serif text-xs italic leading-relaxed text-[var(--ink-secondary)]">
                  &ldquo;{src.snippet}&rdquo;
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-xs">
                <span className="font-mono text-[11px] tabular-nums-strict text-[var(--ink-tertiary)]">
                  {src.relevanceScore}% rel.
                </span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--signal-cobalt)] hover:underline"
                >
                  <span>{dict.openSource}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
