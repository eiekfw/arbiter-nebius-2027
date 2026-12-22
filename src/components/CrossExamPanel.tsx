"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Gavel,
  GitPullRequest,
  Loader2,
  MessageSquare,
  NotebookPen,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type {
  ClaimAudit,
  DispatchResponse,
  DossierReport,
  SourceEvidence,
} from "@/lib/types";
import type { RuntimeKeyConfig } from "./ApiSettingsDialog";
import { verdictStyles } from "./ClaimLedger";

interface CrossExamPanelProps {
  report: DossierReport;
  selectedClaim: ClaimAudit | undefined;
  config: RuntimeKeyConfig;
  locale: Locale;
  dict: Dictionary;
}

interface FollowUpEntry {
  question: string;
  answer: string;
  mode: "live" | "simulated";
  latencyMs: number;
  tokensPerSec: number;
  modelUsed: string;
}

export function CrossExamPanel({
  report,
  selectedClaim,
  config,
  locale,
  dict,
}: CrossExamPanelProps) {
  const [activeChannel, setActiveChannel] = useState<"github" | "notion" | "slack">("github");
  const [destination, setDestination] = useState("");
  const [dispatching, setDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<DispatchResponse | null>(null);
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Follow-up adversarial interrogation state
  const [followUpInput, setFollowUpInput] = useState("");
  const [askingFollowUp, setAskingFollowUp] = useState(false);
  const [followUpEntry, setFollowUpEntry] = useState<FollowUpEntry | null>(null);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const claim = selectedClaim || report.claims[0];

  // Clear follow-up response when user switches claims or dossiers
  useEffect(() => {
    setFollowUpEntry(null);
    setFollowUpError(null);
  }, [report.caseId, claim?.id]);

  const currentDraft = report.dispatchDrafts[activeChannel];

  const sourceMap = new Map<string, SourceEvidence>(
    report.sources.map((s) => [s.id, s])
  );

  const referencedIds = claim
    ? Array.from(new Set([...claim.contradictingSourceIds, ...claim.supportingSourceIds]))
    : [];
  const relevantSources =
    referencedIds.length > 0
      ? referencedIds.map((id) => sourceMap.get(id)).filter((s): s is SourceEvidence => Boolean(s))
      : report.sources.slice(0, 3);

  async function handleFollowUpSubmit(overrideQuestion?: string) {
    if (!claim) return;
    const q = (overrideQuestion ?? followUpInput).trim();
    if (!q) return;

    setAskingFollowUp(true);
    setFollowUpError(null);

    try {
      const res = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: report.target,
          question: q,
          locale,
          forceDemo: config.forceDemo,
          claim,
          sources: report.sources,
          runtimeConfig: {
            nebiusApiKey: config.nebiusApiKey || undefined,
            nebiusBaseUrl: config.nebiusBaseUrl || undefined,
            nanoModel: config.nanoModel || undefined,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Follow-up request failed.");
      }
      setFollowUpEntry({
        question: q,
        answer: json.answer,
        mode: json.mode,
        latencyMs: json.latencyMs,
        tokensPerSec: json.tokensPerSec,
        modelUsed: json.modelUsed,
      });
      setFollowUpInput("");
    } catch (err) {
      setFollowUpError(
        err instanceof Error ? err.message : "Failed to run Nemotron follow-up."
      );
    } finally {
      setAskingFollowUp(false);
    }
  }

  async function handleDispatch() {
    setDispatching(true);
    setDispatchError(null);
    setDispatchResult(null);

    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: activeChannel,
          draft: currentDraft,
          targetRepoOrChannel: destination.trim() || undefined,
          composioApiKey: config.composioApiKey.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Dispatch failed.");
      }
      setDispatchResult(json as DispatchResponse);
    } catch (err) {
      setDispatchError(err instanceof Error ? err.message : "Failed to execute Composio action.");
    } finally {
      setDispatching(false);
    }
  }

  async function handleCopyDraft() {
    try {
      await navigator.clipboard.writeText(`${currentDraft.title}\n\n${currentDraft.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  if (!claim) return null;
  const vStyle = verdictStyles(claim.verdict);

  return (
    <aside className="flex flex-col gap-4" aria-label={dict.crossExamTitle}>
      {/* Adversarial Cross-Examination Chamber */}
      <section className="dossier-sheet rounded-[5px] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Gavel className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.crossExamTitle}
            </h2>
          </div>
          <span
            className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold ${vStyle.pill}`}
          >
            {claim.id} {dict.verdicts[claim.verdict]}
          </span>
        </div>

        <div className="space-y-4 p-4">
          <div>
            <div className="text-xs text-[var(--ink-tertiary)]">{dict.claimUnderAudit}</div>
            <p className="mt-1 font-serif text-[17px] font-medium leading-snug text-[var(--ink-primary)]">
              &ldquo;{claim.claim}&rdquo;
            </p>
          </div>

          {/* Prosecutor vs Defense Split */}
          <div className="grid grid-cols-1 gap-3">
            <div className="rounded-[4px] border border-[#efafc0] bg-[#fdf6f7] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9f1239]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.prosecutorLabel}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
                {claim.prosecutorArgument}
              </p>
            </div>

            <div className="rounded-[4px] border border-[#b7e2d6] bg-[#f4fbf8] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0a6b58]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.defenseLabel}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
                {claim.defenseArgument}
              </p>
            </div>
          </div>

          {/* Final Ruling & Concrete Action */}
          <div className="rounded-[4px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] p-3.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {dict.rulingTitle}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {claim.rulingSummary}
            </p>
            <div className="mt-2.5 border-t border-dashed border-[var(--rule-hairline)] pt-2.5 text-xs font-medium text-[var(--signal-cobalt)]">
              {dict.nextStepLabel} {claim.recommendedAction}
            </div>
          </div>

          {/* Follow-up Adversarial Interrogation (Nemotron 3 Nano) */}
          <div className="no-print space-y-2.5 rounded-[4px] border border-[#b9dec8] bg-[#f6fbf8] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1e6f43]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.followUpTitle}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {dict.followUpSuggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={askingFollowUp}
                  onClick={() => handleFollowUpSubmit(prompt)}
                  className="cursor-pointer rounded-[3px] border border-[#c5e2d0] bg-white px-2 py-1 text-[11px] text-[#1c4b32] transition-colors hover:border-[#1e6f43] disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              className="flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                handleFollowUpSubmit();
              }}
            >
              <input
                type="text"
                value={followUpInput}
                onChange={(e) => setFollowUpInput(e.target.value)}
                placeholder={dict.followUpPlaceholder}
                aria-label={dict.followUpTitle}
                className="min-w-0 flex-1 rounded-[4px] border border-[#c5e2d0] bg-white px-2.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)]"
              />
              <button
                type="submit"
                disabled={askingFollowUp || !followUpInput.trim()}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] bg-[#1e6f43] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#175734] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {askingFollowUp ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : null}
                <span>{askingFollowUp ? dict.followUpThinking : dict.followUpAsk}</span>
              </button>
            </form>

            {followUpError ? (
              <p className="text-xs text-[#b41736]">{followUpError}</p>
            ) : null}

            {followUpEntry ? (
              <div className="rounded-[4px] border border-[#c5e2d0] bg-white p-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#dcebe2] pb-1.5 text-[11px] text-[var(--ink-tertiary)]">
                  <span className="font-medium text-[var(--ink-primary)]">
                    Q: {followUpEntry.question}
                  </span>
                  <span className="font-mono tabular-nums-strict text-[#1e6f43]">
                    {followUpEntry.tokensPerSec} tok/s ({followUpEntry.latencyMs}ms)
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-[var(--ink-primary)]">
                  {followUpEntry.answer}
                </p>
              </div>
            ) : null}
          </div>

          {/* Native <details> Grounded Tavily Citations */}
          <div className="space-y-2 border-t border-[var(--rule-hairline)] pt-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {dict.citedEvidenceTitle} ({relevantSources.length} / {report.sources.length})
            </div>
            {relevantSources.map((src) => {
              const isContradicting = claim.contradictingSourceIds.includes(src.id);
              return (
                <details
                  key={src.id}
                  className="evidence-disclosure rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-2"
                >
                  <summary className="text-xs font-medium text-[var(--ink-primary)]">
                    <span className="font-mono text-[11px] font-semibold text-[var(--signal-cobalt)]">
                      {src.id}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{src.title}</span>
                    <span
                      className={`shrink-0 rounded-[3px] px-1.5 py-0.5 text-[10px] font-medium ${
                        isContradicting
                          ? "bg-[#fcebef] text-[#b41736]"
                          : "bg-[#e8f0fa] text-[#174986]"
                      }`}
                    >
                      {isContradicting ? dict.contradictsTag : src.credibilityTier}
                    </span>
                  </summary>
                  <div className="mt-2 border-t border-dashed border-[var(--rule-hairline)] pt-2 text-xs text-[var(--ink-secondary)]">
                    <p className="font-serif italic leading-relaxed">&ldquo;{src.snippet}&rdquo;</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ink-tertiary)]">
                      <span>
                        {src.domain} ({src.publishedDate})
                      </span>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--signal-cobalt)] underline-offset-2 hover:underline"
                      >
                        <span>{dict.openSource}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stage 4: Composio Action Dispatch Workbench */}
      <section className="dossier-sheet no-print rounded-[5px] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              {dict.dispatchTitle}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
            {currentDraft.composioAction}
          </span>
        </div>

        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Dispatch channel">
            {(
              [
                { id: "github", label: dict.channelGithub, Icon: GitPullRequest },
                { id: "notion", label: dict.channelNotion, Icon: NotebookPen },
                { id: "slack", label: dict.channelSlack, Icon: MessageSquare },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeChannel === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveChannel(id);
                    setDispatchResult(null);
                    setDispatchError(null);
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border px-2.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--signal-cobalt)] bg-[var(--signal-cobalt)] text-white"
                      : "border-[var(--rule-hairline)] bg-white text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="composio-destination"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              {dict.targetDestination}
            </label>
            <input
              id="composio-destination"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={currentDraft.targetHint}
              className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)]"
            />
          </div>

          <div className="rounded-[4px] border border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] p-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {currentDraft.title}
            </div>
            <pre className="mt-1.5 max-h-36 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              {currentDraft.body}
            </pre>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDispatch}
              disabled={dispatching}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[var(--signal-cobalt)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--signal-cobalt-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {dispatching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {dispatching
                  ? dict.dispatchingBtn
                  : config.composioApiKey
                    ? dict.dispatchLiveBtn
                    : dict.dispatchSimBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyDraft}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--rule-strong)]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#0a6b58]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? dict.copiedBtn : dict.copyBtn}</span>
            </button>
          </div>

          {dispatchError ? (
            <div className="rounded-[4px] border border-[#efafc0] bg-[#fcebef] px-3 py-2 text-xs text-[#88132a]">
              {dispatchError}
            </div>
          ) : null}

          {dispatchResult ? (
            <div className="rounded-[4px] border border-[#b7e2d6] bg-[#e6f5f1] px-3 py-2 text-xs text-[#0b5647]">
              <div className="flex items-center justify-between font-semibold">
                <span>
                  {dispatchResult.mode === "live"
                    ? dict.dispatchLiveSuccess
                    : dict.dispatchSimSuccess}
                </span>
                <span className="font-mono text-[11px]">{dispatchResult.referenceId}</span>
              </div>
              <p className="mt-1">{dispatchResult.summary}</p>
            </div>
          ) : null}
        </div>
      </section>
    </aside>
  );
}
