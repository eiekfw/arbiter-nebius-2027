export type ExecutionMode = "live" | "hybrid" | "demo";

export type EntityType =
  | "ai-startup"
  | "open-source-repo"
  | "vendor-rfp"
  | "research-claim";

export type VerdictStatus = "CORROBORATED" | "CONTESTED" | "REFUTED";

export type OverallVerdict = "CLEARED" | "CAUTION" | "HIGH RISK";

export type ClaimCategory =
  | "Architecture"
  | "Benchmarks"
  | "Security"
  | "Licensing"
  | "Commercial";

export type CredibilityTier =
  | "primary"
  | "technical"
  | "press"
  | "community";

export type PipelineStageKey =
  | "tavily"
  | "nemotron_nano"
  | "nemotron_super"
  | "composio";

export type PipelineStageStatus =
  | "idle"
  | "running"
  | "completed"
  | "simulated"
  | "error";

export interface StageTelemetry {
  stage: PipelineStageKey;
  label: string;
  provider: string;
  modelOrTool: string;
  status: PipelineStageStatus;
  latencyMs: number;
  tokensPerSec?: number;
  promptTokens?: number;
  completionTokens?: number;
  itemCount?: number;
  note: string;
}

export interface SourceEvidence {
  id: string;
  title: string;
  url: string;
  domain: string;
  publishedDate: string;
  snippet: string;
  credibilityTier: CredibilityTier;
  relevanceScore: number;
}

export interface ClaimAudit {
  id: string;
  category: ClaimCategory;
  claim: string;
  verdict: VerdictStatus;
  confidence: number;
  prosecutorArgument: string;
  defenseArgument: string;
  rulingSummary: string;
  supportingSourceIds: string[];
  contradictingSourceIds: string[];
  recommendedAction: string;
}

export interface DispatchDraft {
  channel: "github" | "notion" | "slack";
  composioAction: string;
  title: string;
  targetHint: string;
  body: string;
}

export interface RiskDimensions {
  technical: number;
  security: number;
  licensing: number;
  transparency: number;
}

export interface DossierReport {
  caseId: string;
  target: string;
  entityType: EntityType;
  createdAt: string;
  executionMode: ExecutionMode;
  overallVerdict: OverallVerdict;
  integrityScore: number;
  executiveSummary: string;
  keyRedFlag: string;
  riskDimensions: RiskDimensions;
  claims: ClaimAudit[];
  sources: SourceEvidence[];
  reasoningTrace?: string;
  stages: Record<PipelineStageKey, StageTelemetry>;
  dispatchDrafts: {
    github: DispatchDraft;
    notion: DispatchDraft;
    slack: DispatchDraft;
  };
}

export interface InvestigationRequest {
  target: string;
  entityType: EntityType;
  claimsContext?: string;
  presetId?: string;
  forceDemo?: boolean;
  runtimeConfig?: {
    nebiusApiKey?: string;
    nebiusBaseUrl?: string;
    nanoModel?: string;
    superModel?: string;
    tavilyApiKey?: string;
    composioApiKey?: string;
  };
}

export type StreamEvent =
  | { type: "stage"; stage: StageTelemetry }
  | { type: "sources"; sources: SourceEvidence[] }
  | { type: "claims_extracted"; claims: { id: string; category: ClaimCategory; claim: string }[] }
  | { type: "complete"; report: DossierReport }
  | { type: "error"; message: string };

export interface DispatchRequest {
  channel: "github" | "notion" | "slack";
  draft: DispatchDraft;
  targetRepoOrChannel?: string;
  composioApiKey?: string;
  composioEntityId?: string;
}

export interface DispatchResponse {
  ok: boolean;
  mode: "live" | "simulated";
  action: string;
  timestamp: string;
  referenceId: string;
  summary: string;
  rawPayload: Record<string, unknown>;
}
