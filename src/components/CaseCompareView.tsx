"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowRightLeft,
  ArrowUpRight,
  Download,
  ExternalLink,
  FolderClock,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { DossierReport } from "@/lib/types";

interface CaseCompareViewProps {
  archive: DossierReport[];
  activeCaseId: string;
  dict: Dictionary;
  onLoadCase: (dossier: DossierReport) => void;
  onDeleteCase: (caseId: string) => void;
  onResetArchive: () => void;
}

function verdictPillColor(verdict: DossierReport["overallVerdict"]) {
  if (verdict === "CLEARED") return "border-[#a6dcd0] bg-[#e6f5f1] text-[#0a6b58]";
  if (verdict === "CAUTION") return "border-[#f1cb88] bg-[#fef4e2] text-[#945200]";
  return "border-[#efafc0] bg-[#fcebef] text-[#b41736]";
}

export function CaseCompareView({
  archive,
  activeCaseId,
  dict,
  onLoadCase,
  onDeleteCase,
  onResetArchive,
}: CaseCompareViewProps) {
  const [caseAId, setCaseAId] = useState<string>(archive[0]?.caseId || "");
  const [caseBId, setCaseBId] = useState<string>(
    archive[1]?.caseId || archive[0]?.caseId || ""
  );

  useEffect(() => {
    if (archive.length === 0) return;
    if (!archive.some((d) => d.caseId === caseAId)) {
      setCaseAId(archive[0].caseId);
    }
    if (!archive.some((d) => d.caseId === caseBId)) {
      setCaseBId((archive[1] || archive[0]).caseId);
    }
  }, [archive, caseAId, caseBId]);

  const caseA = archive.find((d) => d.caseId === caseAId) || archive[0];
  const caseB = archive.find((d) => d.caseId === caseBId) || archive[1] || archive[0];

  function handleExportComparison() {
    if (!caseA || !caseB) return;
    const scoreDiff = caseB.integrityScore - caseA.integrityScore;
    const md = `# ARBITER Historical Due-Diligence Comparison

## Case A (Baseline): ${caseA.target} (${caseA.caseId})
- **Verdict:** ${caseA.overallVerdict} | **Integrity Index:** ${caseA.integrityScore}/100
- **Key Red Flag:** ${caseA.keyRedFlag}

## Case B (Comparison): ${caseB.target} (${caseB.caseId})
- **Verdict:** ${caseB.overallVerdict} | **Integrity Index:** ${caseB.integrityScore}/100
- **Key Red Flag:** ${caseB.keyRedFlag}

## Delta Summary (Case B vs Case A)
- **Integrity Index Delta:** ${scoreDiff >= 0 ? `+${scoreDiff}` : scoreDiff} points
- **Technical Rigor:** ${caseA.riskDimensions.technical} -> ${caseB.riskDimensions.technical} (${caseB.riskDimensions.technical - caseA.riskDimensions.technical >= 0 ? "+" : ""}${caseB.riskDimensions.technical - caseA.riskDimensions.technical})
- **Security Posture:** ${caseA.riskDimensions.security} -> ${caseB.riskDimensions.security} (${caseB.riskDimensions.security - caseA.riskDimensions.security >= 0 ? "+" : ""}${caseB.riskDimensions.security - caseA.riskDimensions.security})
- **License Hygiene:** ${caseA.riskDimensions.licensing} -> ${caseB.riskDimensions.licensing} (${caseB.riskDimensions.licensing - caseA.riskDimensions.licensing >= 0 ? "+" : ""}${caseB.riskDimensions.licensing - caseA.riskDimensions.licensing})
- **Transparency:** ${caseA.riskDimensions.transparency} -> ${caseB.riskDimensions.transparency} (${caseB.riskDimensions.transparency - caseA.riskDimensions.transparency >= 0 ? "+" : ""}${caseB.riskDimensions.transparency - caseA.riskDimensions.transparency})
`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arbiter-compare-${caseA.caseId.toLowerCase()}-vs-${caseB.caseId.toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (archive.length < 2 || !caseA || !caseB) {
    return (
      <section className="dossier-sheet rounded-[5px] p-6 text-sm text-[var(--ink-secondary)]">
        {dict.compareNeedTwo}
      </section>
    );
  }

  const scoreDelta = caseB.integrityScore - caseA.integrityScore;
  const dimensions: Array<{
    key: keyof DossierReport["riskDimensions"];
    label: string;
  }> = [
    { key: "technical", label: dict.dimTechnical },
    { key: "security", label: dict.dimSecurity },
    { key: "licensing", label: dict.dimLicensing },
    { key: "transparency", label: dict.dimTransparency },
  ];

  const totalLatency = (d: DossierReport) =>
    Object.values(d.stages).reduce((acc, s) => acc + (s.latencyMs || 0), 0);

  const countVerdicts = (d: DossierReport) => {
    const total = Math.max(d.claims.length, 1);
    const corroborated = d.claims.filter((c) => c.verdict === "CORROBORATED").length;
    const contested = d.claims.filter((c) => c.verdict === "CONTESTED").length;
    const refuted = d.claims.filter((c) => c.verdict === "REFUTED").length;
    return { total, corroborated, contested, refuted };
  };

  const distA = countVerdicts(caseA);
  const distB = countVerdicts(caseB);

  return (
    <div className="space-y-5">
      {/* Selector & Top Delta Header */}
      <section className="dossier-sheet rounded-[5px] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)] pb-4">
          <div className="flex items-center gap-2.5">
            <ArrowRightLeft className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                {dict.compareTitle}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">{dict.compareSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportComparison}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--rule-strong)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.compareExportBtn}</span>
          </button>
        </div>

        {/* Case A vs Case B Selectors + Delta Score */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-[4px] border border-[#b9cde6] bg-[#f4f8fd] p-3.5 lg:col-span-5">
            <label
              htmlFor="compare-case-a"
              className="block text-xs font-semibold text-[var(--signal-cobalt)]"
            >
              {dict.compareCaseA}
            </label>
            <select
              id="compare-case-a"
              value={caseA.caseId}
              onChange={(e) => setCaseAId(e.target.value)}
              className="mt-1.5 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-2.5 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              {archive.map((item) => (
                <option key={item.caseId} value={item.caseId}>
                  [{item.caseId}] {item.target} ({item.integrityScore}/100)
                </option>
              ))}
            </select>
            <div className="mt-3 flex items-center justify-between">
              <span
                className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${verdictPillColor(
                  caseA.overallVerdict
                )}`}
              >
                {dict.overallVerdicts[caseA.overallVerdict]}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums-strict text-[var(--ink-primary)]">
                {caseA.integrityScore}
                <span className="text-xs font-normal text-[var(--ink-tertiary)]">/100</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[4px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] p-3 text-center lg:col-span-2">
            <span className="text-[11px] font-medium text-[var(--ink-tertiary)]">
              {dict.compareScoreDelta}
            </span>
            <div
              className={`mt-1 inline-flex items-center gap-1 font-mono text-2xl font-bold tabular-nums-strict ${
                scoreDelta > 0
                  ? "text-[#0a6b58]"
                  : scoreDelta < 0
                    ? "text-[#b41736]"
                    : "text-[var(--ink-secondary)]"
              }`}
            >
              {scoreDelta > 0 ? (
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              ) : scoreDelta < 0 ? (
                <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
              ) : null}
              <span>{scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta}</span>
            </div>
            <span className="mt-1 font-mono text-[11px] text-[var(--ink-tertiary)]">
              {caseA.integrityScore} → {caseB.integrityScore}
            </span>
          </div>

          <div className="rounded-[4px] border border-[#b7e2d6] bg-[#f3fbf8] p-3.5 lg:col-span-5">
            <label
              htmlFor="compare-case-b"
              className="block text-xs font-semibold text-[#0a6b58]"
            >
              {dict.compareCaseB}
            </label>
            <select
              id="compare-case-b"
              value={caseB.caseId}
              onChange={(e) => setCaseBId(e.target.value)}
              className="mt-1.5 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-2.5 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              {archive.map((item) => (
                <option key={item.caseId} value={item.caseId}>
                  [{item.caseId}] {item.target} ({item.integrityScore}/100)
                </option>
              ))}
            </select>
            <div className="mt-3 flex items-center justify-between">
              <span
                className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${verdictPillColor(
                  caseB.overallVerdict
                )}`}
              >
                {dict.overallVerdicts[caseB.overallVerdict]}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums-strict text-[var(--ink-primary)]">
                {caseB.integrityScore}
                <span className="text-xs font-normal text-[var(--ink-tertiary)]">/100</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Axis Risk Dimension Paired Comparison + Verdict Distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="dossier-sheet rounded-[5px] p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            {dict.compareDimensionDelta}
          </h3>
          <div className="mt-4 space-y-4">
            {dimensions.map((dim) => {
              const valA = caseA.riskDimensions[dim.key];
              const valB = caseB.riskDimensions[dim.key];
              const delta = valB - valA;
              return (
                <div key={dim.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">{dim.label}</span>
                    <div className="flex items-center gap-2 font-mono tabular-nums-strict">
                      <span className="text-[var(--signal-cobalt)]">A: {valA}</span>
                      <span className="text-[#0a6b58]">B: {valB}</span>
                      <span
                        className={`rounded-[3px] px-1.5 py-0.5 text-[11px] font-semibold ${
                          delta > 0
                            ? "bg-[#e6f5f1] text-[#0a6b58]"
                            : delta < 0
                              ? "bg-[#fcebef] text-[#b41736]"
                              : "bg-[#f1f5f9] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4ecf4]">
                      <div
                        className="h-full rounded-full bg-[var(--signal-cobalt)] transition-[width] duration-500"
                        style={{ width: `${valA}%` }}
                      />
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4ecf4]">
                      <div
                        className="h-full rounded-full bg-[#0a6b58] transition-[width] duration-500"
                        style={{ width: `${valB}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Verdict Distribution + Telemetry Table */}
        <section className="dossier-sheet flex flex-col justify-between gap-4 rounded-[5px] p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.compareVerdictDist}
            </h3>

            <div className="mt-3 space-y-3">
              {[
                { label: `A · ${caseA.caseId}`, dist: distA },
                { label: `B · ${caseB.caseId}`, dist: distB },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
                    <span className="font-mono font-medium text-[var(--ink-primary)]">
                      {row.label}
                    </span>
                    <span className="font-mono text-[11px]">
                      {row.dist.corroborated} / {row.dist.contested} / {row.dist.refuted}
                    </span>
                  </div>
                  <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-[#e4ecf4]">
                    <div
                      className="bg-[#0a6b58]"
                      style={{ width: `${(row.dist.corroborated / row.dist.total) * 100}%` }}
                      title={dict.verdicts.CORROBORATED}
                    />
                    <div
                      className="bg-[#945200]"
                      style={{ width: `${(row.dist.contested / row.dist.total) * 100}%` }}
                      title={dict.verdicts.CONTESTED}
                    />
                    <div
                      className="bg-[#b41736]"
                      style={{ width: `${(row.dist.refuted / row.dist.total) * 100}%` }}
                      title={dict.verdicts.REFUTED}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--rule-hairline)] pt-4">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.compareTelemetryTitle}
            </h3>
            <table className="mt-2.5 w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--rule-hairline)] text-left text-[var(--ink-tertiary)]">
                  <th className="py-1.5 font-medium">{dict.compareMetricCol}</th>
                  <th className="py-1.5 text-right font-mono font-medium text-[var(--signal-cobalt)]">
                    {dict.compareShortA}
                  </th>
                  <th className="py-1.5 text-right font-mono font-medium text-[#0a6b58]">
                    {dict.compareShortB}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[var(--rule-hairline)] font-mono tabular-nums-strict">
                <tr>
                  <td className="py-1.5 font-sans text-[var(--ink-secondary)]">
                    {dict.compareTotalLatency}
                  </td>
                  <td className="py-1.5 text-right">{(totalLatency(caseA) / 1000).toFixed(2)}s</td>
                  <td className="py-1.5 text-right">{(totalLatency(caseB) / 1000).toFixed(2)}s</td>
                </tr>
                <tr>
                  <td className="py-1.5 font-sans text-[var(--ink-secondary)]">Nemotron Nano</td>
                  <td className="py-1.5 text-right">
                    {caseA.stages.nemotron_nano.tokensPerSec ?? "—"} tok/s
                  </td>
                  <td className="py-1.5 text-right">
                    {caseB.stages.nemotron_nano.tokensPerSec ?? "—"} tok/s
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 font-sans text-[var(--ink-secondary)]">Nemotron Super</td>
                  <td className="py-1.5 text-right">
                    {caseA.stages.nemotron_super.tokensPerSec ?? "—"} tok/s
                  </td>
                  <td className="py-1.5 text-right">
                    {caseB.stages.nemotron_super.tokensPerSec ?? "—"} tok/s
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 font-sans text-[var(--ink-secondary)]">
                    {dict.compareSourcesCount}
                  </td>
                  <td className="py-1.5 text-right">{caseA.sources.length}</td>
                  <td className="py-1.5 text-right">{caseB.sources.length}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Side-by-Side Key Red Flags & Executive Summaries */}
      <section className="dossier-sheet rounded-[5px] p-5">
        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
          {dict.compareRedFlagsTitle}
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { tag: dict.compareShortA, item: caseA, accent: "border-[#b9cde6]" },
            { tag: dict.compareShortB, item: caseB, accent: "border-[#b7e2d6]" },
          ].map(({ tag, item, accent }) => (
            <div key={tag} className={`rounded-[4px] border ${accent} bg-[var(--sheet-subtle)] p-4`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                  {tag} ({item.caseId})
                </span>
                <button
                  type="button"
                  onClick={() => onLoadCase(item)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--signal-cobalt)] hover:underline"
                >
                  <span>{dict.compareLoadCase}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
              <h4 className="mt-1 font-serif text-base font-semibold text-[var(--ink-primary)]">
                {item.target}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {item.executiveSummary}
              </p>
              <div className="mt-2.5 rounded-[3px] border border-[#efafc0] bg-[#fdf4f6] px-2.5 py-2 text-xs text-[#88132a]">
                <strong>{dict.keyRedFlagLabel} </strong>
                {item.keyRedFlag}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Persistent Archive List */}
      <section className="dossier-sheet rounded-[5px] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <FolderClock className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.compareArchiveTitle} ({archive.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onResetArchive}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--rule-hairline)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{dict.compareClearHistory}</span>
          </button>
        </div>

        <div className="divide-y divide-[var(--rule-hairline)]">
          {archive.map((item) => {
            const isCurrent = item.caseId === activeCaseId;
            return (
              <div
                key={item.caseId}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                  isCurrent ? "bg-[#edf3fb]" : "bg-white"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {item.caseId}
                    </span>
                    <span
                      className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${verdictPillColor(
                        item.overallVerdict
                      )}`}
                    >
                      {dict.overallVerdicts[item.overallVerdict]}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums-strict text-[var(--ink-primary)]">
                      {item.integrityScore}/100
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium text-[var(--ink-primary)]">
                    {item.target}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadCase(item)}
                    className="cursor-pointer rounded-[3px] border border-[var(--rule-hairline)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--signal-cobalt)] hover:border-[var(--signal-cobalt)]"
                  >
                    {dict.compareLoadCase}
                  </button>
                  {archive.length > 2 ? (
                    <button
                      type="button"
                      onClick={() => onDeleteCase(item.caseId)}
                      aria-label={`${dict.compareDeleteCase} ${item.caseId}`}
                      className="cursor-pointer rounded-[3px] border border-[var(--rule-hairline)] bg-white p-1.5 text-[var(--ink-tertiary)] hover:border-[#efafc0] hover:text-[#b41736]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
