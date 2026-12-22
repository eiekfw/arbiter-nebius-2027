"use client";

import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  Compass,
  Download,
  Grid3x3,
  KeyRound,
  Languages,
  Loader2,
  Play,
  Printer,
  Radar,
  Scale,
  SlidersHorizontal,
} from "lucide-react";
import { DICTIONARIES, type Locale } from "@/lib/i18n";
import { CASE_PRESETS } from "@/lib/presets";
import {
  getLocalizedPresetDossier,
  getPresetClaimsContext,
  getPresetShortLabel,
} from "@/lib/presets-zh";
import type {
  DossierReport,
  EntityType,
  PipelineStageKey,
  StageTelemetry,
  StreamEvent,
  VerdictStatus,
} from "@/lib/types";
import { ApiSettingsDialog, type RuntimeKeyConfig } from "./ApiSettingsDialog";
import { CaseCompareView } from "./CaseCompareView";
import { ClaimLedger } from "./ClaimLedger";
import { CrossExamPanel } from "./CrossExamPanel";
import { EvidenceMatrix } from "./EvidenceMatrix";
import { PipelineConduit } from "./PipelineConduit";

const ENTITY_ORDER: EntityType[] = [
  "ai-startup",
  "open-source-repo",
  "vendor-rfp",
  "research-claim",
];

const ARCHIVE_STORAGE_KEY = "arbiter:archive:v1";
const LOCALE_STORAGE_KEY = "arbiter:locale:v1";

type WorkspaceTab = "ledger" | "matrix" | "compare";

function buildDefaultArchive(locale: Locale): DossierReport[] {
  return CASE_PRESETS.map((p) => getLocalizedPresetDossier(p.id, locale));
}

export function WarRoomApp() {
  const initialPreset = CASE_PRESETS[0];

  const [locale, setLocale] = useState<Locale>("en");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("ledger");

  const [target, setTarget] = useState(initialPreset.target);
  const [entityType, setEntityType] = useState<EntityType>(initialPreset.entityType);
  const [claimsContext, setClaimsContext] = useState(initialPreset.claimsContext);
  const [activePresetId, setActivePresetId] = useState<string | undefined>(initialPreset.id);

  const [report, setReport] = useState<DossierReport>(initialPreset.demoDossier);
  const [archive, setArchive] = useState<DossierReport[]>(() => buildDefaultArchive("en"));
  const [liveStages, setLiveStages] = useState<Record<PipelineStageKey, StageTelemetry>>(
    initialPreset.demoDossier.stages
  );
  const [selectedClaimId, setSelectedClaimId] = useState<string>(
    initialPreset.demoDossier.claims[0]?.id || "C-01"
  );
  const [filterVerdict, setFilterVerdict] = useState<"ALL" | VerdictStatus>("ALL");

  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [serverEnv, setServerEnv] = useState({
    nebiusConfigured: false,
    tavilyConfigured: false,
    composioConfigured: false,
  });

  const [config, setConfig] = useState<RuntimeKeyConfig>({
    nebiusApiKey: "",
    nebiusBaseUrl: "https://api.tokenfactory.nebius.com/v1",
    nanoModel: "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B",
    superModel: "nvidia/nemotron-3-super-120b-a12b",
    tavilyApiKey: "",
    composioApiKey: "",
    forceDemo: false,
  });

  const dict = DICTIONARIES[locale];

  // Hydrate persisted locale + dossier archive safely after mount
  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      const resolvedLocale: Locale = savedLocale === "zh-TW" ? "zh-TW" : "en";
      if (resolvedLocale === "zh-TW") {
        setLocale("zh-TW");
        const zhFirst = getLocalizedPresetDossier(initialPreset.id, "zh-TW");
        setReport(zhFirst);
        setTarget(zhFirst.target);
        setClaimsContext(getPresetClaimsContext(initialPreset, "zh-TW"));
        setLiveStages(zhFirst.stages);
      }

      const rawArchive = localStorage.getItem(ARCHIVE_STORAGE_KEY);
      if (rawArchive) {
        const parsed = JSON.parse(rawArchive) as DossierReport[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          setArchive(parsed);
        } else {
          setArchive(buildDefaultArchive(resolvedLocale));
        }
      } else {
        setArchive(buildDefaultArchive(resolvedLocale));
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [initialPreset]);

  useEffect(() => {
    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setServerEnv(data.serverEnv);
        setConfig((prev) => ({
          ...prev,
          nebiusBaseUrl: data.defaults.nebiusBaseUrl || prev.nebiusBaseUrl,
          nanoModel: data.defaults.nanoModel || prev.nanoModel,
          superModel: data.defaults.superModel || prev.superModel,
        }));
      })
      .catch(() => {
        // Ignore transient startup check errors
      });
  }, []);

  function persistArchive(next: DossierReport[]) {
    setArchive(next);
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(next.slice(0, 16)));
    } catch {
      // Ignore quota errors
    }
  }

  function upsertArchive(entry: DossierReport) {
    setArchive((prev) => {
      const filtered = prev.filter((item) => item.caseId !== entry.caseId);
      const updated = [entry, ...filtered].slice(0, 16);
      try {
        localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function handleLocaleToggle(nextLocale: Locale) {
    setLocale(nextLocale);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage errors
    }

    // Re-localize built-in preset dossiers in active view and archive seamlessly
    const presetMap = new Map(
      CASE_PRESETS.map((p) => [
        p.demoDossier.caseId,
        getLocalizedPresetDossier(p.id, nextLocale),
      ])
    );

    if (activePresetId) {
      const matchedPreset = CASE_PRESETS.find((p) => p.id === activePresetId);
      if (matchedPreset) {
        const localized = getLocalizedPresetDossier(matchedPreset.id, nextLocale);
        setReport(localized);
        setTarget(localized.target);
        setClaimsContext(getPresetClaimsContext(matchedPreset, nextLocale));
        setLiveStages(localized.stages);
      }
    } else if (presetMap.has(report.caseId)) {
      const localized = presetMap.get(report.caseId)!;
      setReport(localized);
      setLiveStages(localized.stages);
    }

    setArchive((prev) => {
      const updated = prev.map((item) => presetMap.get(item.caseId) || item);
      try {
        localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  const hasLiveNebius =
    !config.forceDemo && (Boolean(config.nebiusApiKey.trim()) || serverEnv.nebiusConfigured);

  async function runInvestigation(override?: {
    target: string;
    entityType: EntityType;
    claimsContext: string;
    presetId?: string;
  }) {
    const reqTarget = (override?.target ?? target).trim();
    if (!reqTarget) {
      setErrorMessage(dict.emptyTargetError);
      return;
    }

    setIsRunning(true);
    setErrorMessage(null);
    setFilterVerdict("ALL");
    if (activeTab === "compare") {
      setActiveTab("ledger");
    }

    setLiveStages({
      tavily: {
        stage: "tavily",
        label: dict.stageLabels.tavily,
        provider: "Tavily Search API",
        modelOrTool: "advanced-search",
        status: "running",
        latencyMs: 0,
        note: locale === "zh-TW" ? "正在啟動多路即時網路搜證..." : "Initiating search sweep...",
      },
      nemotron_nano: {
        stage: "nemotron_nano",
        label: dict.stageLabels.nemotron_nano,
        provider: "Nebius Token Factory",
        modelOrTool: config.nanoModel,
        status: "idle",
        latencyMs: 0,
        note: locale === "zh-TW" ? "等待搜證資料送達" : "Queued behind web reconnaissance",
      },
      nemotron_super: {
        stage: "nemotron_super",
        label: dict.stageLabels.nemotron_super,
        provider: "Nebius Token Factory",
        modelOrTool: config.superModel,
        status: "idle",
        latencyMs: 0,
        note: locale === "zh-TW" ? "等待 Nemotron Nano 拆解主張" : "Queued behind Nemotron Nano",
      },
      composio: {
        stage: "composio",
        label: dict.stageLabels.composio,
        provider: "Composio Tool Router",
        modelOrTool: "GITHUB / NOTION / SLACK",
        status: "idle",
        latencyMs: 0,
        note: locale === "zh-TW" ? "等待最終裁決報告" : "Queued behind final ruling",
      },
    });

    try {
      const res = await fetch("/api/investigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: reqTarget,
          entityType: override?.entityType ?? entityType,
          claimsContext: override?.claimsContext ?? claimsContext,
          presetId: override ? override.presetId : activePresetId,
          locale,
          forceDemo: config.forceDemo,
          runtimeConfig: {
            nebiusApiKey: config.nebiusApiKey || undefined,
            nebiusBaseUrl: config.nebiusBaseUrl || undefined,
            nanoModel: config.nanoModel || undefined,
            superModel: config.superModel || undefined,
            tavilyApiKey: config.tavilyApiKey || undefined,
            composioApiKey: config.composioApiKey || undefined,
          },
        }),
      });

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;
          const event = JSON.parse(line) as StreamEvent;

          if (event.type === "stage") {
            setLiveStages((prev) => ({
              ...prev,
              [event.stage.stage]: event.stage,
            }));
          } else if (event.type === "complete") {
            setReport(event.report);
            setLiveStages(event.report.stages);
            setSelectedClaimId(event.report.claims[0]?.id || "C-01");
            upsertArchive(event.report);
          } else if (event.type === "error") {
            setErrorMessage(event.message);
          }
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Investigation pipeline failed unexpectedly."
      );
    } finally {
      setIsRunning(false);
    }
  }

  function handleExportMarkdown() {
    const md = report.dispatchDrafts.github.body;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.caseId.toLowerCase()}-dossier.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleLoadArchiveCase(dossier: DossierReport) {
    setReport(dossier);
    setLiveStages(dossier.stages);
    setTarget(dossier.target);
    setEntityType(dossier.entityType);
    setActivePresetId(
      CASE_PRESETS.find((p) => p.demoDossier.caseId === dossier.caseId)?.id
    );
    setSelectedClaimId(dossier.claims[0]?.id || "C-01");
    setFilterVerdict("ALL");
    setActiveTab("ledger");
  }

  const selectedClaim =
    report.claims.find((c) => c.id === selectedClaimId) || report.claims[0];

  return (
    <div className="min-h-screen pb-14">
      {/* Top Situation Desk Bar */}
      <header className="no-print sticky top-0 z-20 border-b border-[var(--rule-strong)] bg-[#0d1f33] text-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#3a6394] bg-[#174986]">
              <Compass className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-semibold tracking-[0.14em] text-white">
                  ARBITER
                </span>
                <span className="hidden rounded-[3px] border border-[#2d4e73] bg-[#152d48] px-2 py-0.5 text-[11px] font-medium text-[#b9d4f2] sm:inline-block">
                  {dict.hackathonBadge}
                </span>
              </div>
              <p className="text-xs text-[#a9bfd6]">{dict.appSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bilingual EN / 繁中 Segmented Toggle */}
            <div
              role="group"
              aria-label="Interface language"
              className="inline-flex items-center rounded-[4px] border border-[#355478] bg-[#12273f] p-0.5 text-xs"
            >
              <Languages className="mx-1.5 h-3.5 w-3.5 text-[#8cb2dc]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleLocaleToggle("en")}
                aria-pressed={locale === "en"}
                className={`cursor-pointer rounded-[3px] px-2 py-1 font-medium transition-colors ${
                  locale === "en"
                    ? "bg-[#174986] text-white"
                    : "text-[#a9bfd6] hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLocaleToggle("zh-TW")}
                aria-pressed={locale === "zh-TW"}
                className={`cursor-pointer rounded-[3px] px-2 py-1 font-medium transition-colors ${
                  locale === "zh-TW"
                    ? "bg-[#174986] text-white"
                    : "text-[#a9bfd6] hover:text-white"
                }`}
              >
                繁中
              </button>
            </div>

            <span
              className={`hidden items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-xs font-medium md:inline-flex ${
                hasLiveNebius
                  ? "border-[#2f855a] bg-[#123828] text-[#9ae6b4]"
                  : "border-[#355478] bg-[#16304d] text-[#c7ddf5]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  hasLiveNebius ? "bg-[#48bb78]" : "bg-[#7fb3f0]"
                }`}
                aria-hidden="true"
              />
              {hasLiveNebius ? dict.liveApiBadge : dict.demoModeBadge}
            </span>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#355478] bg-[#16304d] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1f4269] lg:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.printBrief}</span>
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#355478] bg-[#16304d] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1f4269]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.exportDossier}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#4a74a3] bg-[#174986] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1f5ca6]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.apiKeysBtn}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-5 px-4 pt-5 sm:px-6">
        {/* Intake Command Desk */}
        <section
          aria-label={dict.intakeTitle}
          className="dossier-sheet no-print rounded-[5px] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
            <div className="flex items-center gap-2">
              <Radar className="h-4 w-4 text-[var(--signal-cobalt)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                {dict.intakeTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[var(--ink-tertiary)]">{dict.sampleBriefs}</span>
              {CASE_PRESETS.map((preset) => {
                const isSelectedPreset = activePresetId === preset.id;
                const localizedDossier = getLocalizedPresetDossier(preset.id, locale);
                const localizedContext = getPresetClaimsContext(preset, locale);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setTarget(localizedDossier.target);
                      setEntityType(preset.entityType);
                      setClaimsContext(localizedContext);
                      setActivePresetId(preset.id);
                      runInvestigation({
                        target: localizedDossier.target,
                        entityType: preset.entityType,
                        claimsContext: localizedContext,
                        presetId: preset.id,
                      });
                    }}
                    disabled={isRunning}
                    className={`cursor-pointer rounded-[3px] border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${
                      isSelectedPreset
                        ? "border-[var(--signal-cobalt)] bg-[var(--signal-cobalt-tint)] text-[var(--signal-cobalt)]"
                        : "border-[var(--rule-hairline)] bg-[var(--sheet-subtle)] text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {getPresetShortLabel(preset, locale)}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            className="mt-3.5 grid grid-cols-1 gap-3 lg:grid-cols-12"
            onSubmit={(e) => {
              e.preventDefault();
              runInvestigation();
            }}
          >
            <div className="lg:col-span-5">
              <label
                htmlFor="target-input"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                {dict.targetLabel}
              </label>
              <input
                id="target-input"
                type="text"
                required
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  setActivePresetId(undefined);
                }}
                placeholder={dict.targetPlaceholder}
                className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)]"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="entity-type"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                {dict.profileLabel}
              </label>
              <select
                id="entity-type"
                value={entityType}
                onChange={(e) => setEntityType(e.target.value as EntityType)}
                className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-2.5 py-2 text-sm text-[var(--ink-primary)]"
              >
                {ENTITY_ORDER.map((val) => (
                  <option key={val} value={val}>
                    {dict.entityTypes[val]}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="claims-context"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                {dict.claimsLabel}
              </label>
              <input
                id="claims-context"
                type="text"
                value={claimsContext}
                onChange={(e) => {
                  setClaimsContext(e.target.value);
                  setActivePresetId(undefined);
                }}
                placeholder={dict.claimsPlaceholder}
                className="mt-1 w-full rounded-[4px] border border-[var(--rule-hairline)] bg-white px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)]"
              />
            </div>

            <div className="flex items-end lg:col-span-2">
              <button
                type="submit"
                disabled={isRunning}
                className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[var(--signal-cobalt)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--signal-cobalt-hover)] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                )}
                <span>{isRunning ? dict.auditing : dict.runAudit}</span>
              </button>
            </div>
          </form>

          {errorMessage ? (
            <div
              role="alert"
              className="mt-3 flex items-center justify-between gap-3 rounded-[4px] border border-[#efafc0] bg-[#fcebef] px-3.5 py-2 text-xs text-[#88132a]"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold underline"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                {dict.checkApiSettings}
              </button>
            </div>
          ) : null}
        </section>

        {/* Live 4-Stage Pipeline Schematic & Dual-Tier Nemotron Telemetry */}
        <PipelineConduit stages={liveStages} isRunning={isRunning} dict={dict} />

        {/* Workbench View Switcher Strip */}
        <nav
          aria-label="Workbench views"
          className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-strong)] pb-2.5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {(
              [
                { id: "ledger", label: dict.tabLedger, Icon: Scale },
                { id: "matrix", label: dict.tabMatrix, Icon: Grid3x3 },
                {
                  id: "compare",
                  label: `${dict.tabCompare} (${archive.length})`,
                  Icon: ArrowRightLeft,
                },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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

          <div className="font-mono text-xs text-[var(--ink-tertiary)]">
            {report.caseId}
          </div>
        </nav>

        {/* Active View Content */}
        {activeTab === "compare" ? (
          <CaseCompareView
            archive={archive}
            activeCaseId={report.caseId}
            dict={dict}
            onLoadCase={handleLoadArchiveCase}
            onDeleteCase={(caseId) => {
              persistArchive(archive.filter((item) => item.caseId !== caseId));
            }}
            onResetArchive={() => {
              persistArchive(buildDefaultArchive(locale));
            }}
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 xl:col-span-7">
              {activeTab === "ledger" ? (
                <ClaimLedger
                  report={report}
                  selectedClaimId={selectedClaim?.id || "C-01"}
                  filterVerdict={filterVerdict}
                  dict={dict}
                  onFilterChange={setFilterVerdict}
                  onSelectClaim={setSelectedClaimId}
                />
              ) : (
                <EvidenceMatrix
                  report={report}
                  selectedClaimId={selectedClaim?.id || "C-01"}
                  dict={dict}
                  onSelectClaim={(id) => {
                    setSelectedClaimId(id);
                  }}
                />
              )}
            </div>

            <div className="lg:col-span-5 xl:col-span-5">
              <CrossExamPanel
                report={report}
                selectedClaim={selectedClaim}
                config={config}
                locale={locale}
                dict={dict}
              />
            </div>
          </div>
        )}
      </main>

      <ApiSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={config}
        onChange={setConfig}
        dict={dict}
        serverEnv={serverEnv}
      />
    </div>
  );
}
