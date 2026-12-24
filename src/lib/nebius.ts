import type { ClaimAudit, ClaimCategory, RiskDimensions, SourceEvidence } from "./types";

export const DEFAULT_NEBIUS_BASE_URL =
  process.env.NEBIUS_BASE_URL || "https://api.tokenfactory.nebius.com/v1";

export const DEFAULT_NANO_MODEL =
  process.env.NEBIUS_NANO_MODEL || "nvidia/Nemotron-3_5-Lightning";

export const DEFAULT_SUPER_MODEL =
  process.env.NEBIUS_SUPER_MODEL || "nvidia/Nemotron-3.5-Super-VL";

export interface NebiusCallResult<T> {
  data: T;
  rawText: string;
  reasoningTrace?: string;
  modelUsed: string;
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
  tokensPerSec: number;
}

interface ChatCompletionPayload {
  choices?: Array<{
    finish_reason?: string | null;
    message?: {
      content?: string | null;
      reasoning?: string | null;
      reasoning_content?: string | null;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
  model?: string;
}

function stripThinkBlocks(text: string): { clean: string; trace?: string } {
  const thinkMatches = text.match(/<think>([\s\S]*?)<\/think>/gi);
  let trace: string | undefined;
  if (thinkMatches && thinkMatches.length > 0) {
    trace = thinkMatches
      .map((m) => m.replace(/<\/?think>/gi, "").trim())
      .join("\n\n");
  }
  const clean = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  return { clean, trace };
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Model response did not contain a valid JSON object.");
  }
  const slice = candidate.slice(firstBrace, lastBrace + 1);
  return JSON.parse(slice);
}

async function callNebiusChat(params: {
  apiKey: string;
  baseUrl: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxTokens: number;
  jsonMode?: boolean;
  enableThinking?: boolean;
}): Promise<{
  content: string;
  reasoningTrace?: string;
  modelUsed: string;
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
  tokensPerSec: number;
}> {
  const endpoint = `${params.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const startedAt = performance.now();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: "system", content: params.systemPrompt },
        { role: "user", content: params.userPrompt },
      ],
      temperature: params.temperature,
      max_tokens: params.maxTokens,
      ...(params.jsonMode !== false ? { response_format: { type: "json_object" } } : {}),
      ...(params.enableThinking === false
        ? { chat_template_kwargs: { enable_thinking: false } }
        : {}),
    }),
    signal: AbortSignal.timeout(65000),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      `Nebius Token Factory error (${res.status}) for ${params.model}: ${errBody.slice(0, 260)}`
    );
  }

  const json = (await res.json()) as ChatCompletionPayload;
  const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  const choice = json.choices?.[0];
  const rawContent = choice?.message?.content ?? "";
  const explicitReasoning =
    choice?.message?.reasoning || choice?.message?.reasoning_content || undefined;
  const { clean, trace } = stripThinkBlocks(rawContent);

  if (!clean && choice?.finish_reason === "length") {
    throw new Error(
      `${params.model} hit max_tokens during reasoning before emitting final JSON. Retry or raise token budget.`
    );
  }

  const promptTokens =
    json.usage?.prompt_tokens ??
    Math.round((params.systemPrompt.length + params.userPrompt.length) / 4);
  const completionTokens =
    json.usage?.completion_tokens ??
    Math.max(40, Math.round((rawContent.length + (explicitReasoning?.length || 0)) / 4));
  const tokensPerSec = Number(((completionTokens / latencyMs) * 1000).toFixed(1));

  return {
    content: clean,
    reasoningTrace: explicitReasoning || trace,
    modelUsed: json.model || params.model,
    latencyMs,
    promptTokens,
    completionTokens,
    tokensPerSec,
  };
}

export interface NanoExtractionOutput {
  searchQueries: string[];
  claims: Array<{
    id: string;
    category: ClaimCategory;
    claim: string;
  }>;
}

export async function runNemotronNanoExtraction(params: {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  target: string;
  entityType: string;
  claimsContext?: string;
  initialSources: SourceEvidence[];
  locale?: "en" | "zh-TW";
}): Promise<NebiusCallResult<NanoExtractionOutput>> {
  const languageDirective =
    params.locale === "zh-TW"
      ? "Write all claim strings in crisp Traditional Chinese (繁體中文，台灣工程用語), keeping JSON keys and category enum values strictly in English."
      : "Write all claim strings in crisp English.";

  const systemPrompt = `You are Stage 2 (Fast Triage & Claim Extractor) in ARBITER, an adversarial technical due-diligence system powered by NVIDIA Nemotron 3 Nano on Nebius Token Factory.
Your job: extract 4 to 5 sharp, atomic, falsifiable technical, security, licensing, benchmark, or commercial claims about the target subject, plus 2 focused web search queries to uncover contradictions.
${languageDirective}
Respond ONLY with strict JSON matching this schema:
{
  "searchQueries": ["query 1", "query 2"],
  "claims": [
    { "id": "C-01", "category": "Benchmarks|Architecture|Security|Licensing|Commercial", "claim": "Specific falsifiable statement" }
  ]
}`;

  const sourceDigest = params.initialSources
    .slice(0, 6)
    .map((s) => `[${s.id}] (${s.domain}) ${s.title}: ${s.snippet}`)
    .join("\n");

  const userPrompt = `Target Subject: ${params.target}
Entity Type: ${params.entityType}
User-Provided Claims / Context: ${params.claimsContext || "None supplied; derive verifiable claims from public evidence and industry positioning."}

Initial Reconnaissance Snippets:
${sourceDigest || "No live snippets available yet."}

Extract 4-5 atomic verifiable claims now.`;

  const result = await callNebiusChat({
    apiKey: params.apiKey,
    baseUrl: params.baseUrl || DEFAULT_NEBIUS_BASE_URL,
    model: params.model || DEFAULT_NANO_MODEL,
    systemPrompt,
    userPrompt,
    temperature: 0.2,
    maxTokens: 3500,
    enableThinking: false,
  });

  const parsed = extractJsonObject(result.content) as Partial<NanoExtractionOutput>;
  const validCategories: ClaimCategory[] = [
    "Architecture",
    "Benchmarks",
    "Security",
    "Licensing",
    "Commercial",
  ];

  const normalizedClaims = (parsed.claims || []).slice(0, 5).map((item, idx) => ({
    id: item.id || `C-0${idx + 1}`,
    category: validCategories.includes(item.category) ? item.category : "Architecture",
    claim: String(item.claim || "Unspecified technical claim").trim(),
  }));

  if (normalizedClaims.length === 0) {
    throw new Error("Nemotron Nano returned zero claims.");
  }

  return {
    data: {
      searchQueries: (parsed.searchQueries || []).slice(0, 3).map(String),
      claims: normalizedClaims,
    },
    rawText: result.content,
    reasoningTrace: result.reasoningTrace,
    modelUsed: result.modelUsed,
    latencyMs: result.latencyMs,
    promptTokens: result.promptTokens,
    completionTokens: result.completionTokens,
    tokensPerSec: result.tokensPerSec,
  };
}

export interface SuperAuditOutput {
  overallVerdict: "CLEARED" | "CAUTION" | "HIGH RISK";
  integrityScore: number;
  executiveSummary: string;
  keyRedFlag: string;
  riskDimensions: RiskDimensions;
  claims: ClaimAudit[];
}

export async function runNemotronSuperAudit(params: {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  target: string;
  entityType: string;
  extractedClaims: Array<{ id: string; category: ClaimCategory; claim: string }>;
  sources: SourceEvidence[];
  locale?: "en" | "zh-TW";
}): Promise<NebiusCallResult<SuperAuditOutput>> {
  const languageDirective =
    params.locale === "zh-TW"
      ? "Write executiveSummary, keyRedFlag, claim, prosecutorArgument, defenseArgument, rulingSummary, and recommendedAction in authoritative Traditional Chinese (繁體中文，台灣專業術語), keeping JSON keys and enum values (CLEARED|CAUTION|HIGH RISK, CORROBORATED|CONTESTED|REFUTED) strictly in English."
      : "Write all narrative fields in authoritative English.";

  const systemPrompt = `You are Stage 3 (Adversarial Cross-Examination & Final Arbiter) running on NVIDIA Nemotron 3 Super 120B MoE via Nebius Token Factory.
For each claim, run a rigorous two-sided adversarial cross-examination grounded strictly in the provided source evidence:
- Prosecutor (Red Team): identifies missing methodology, undisclosed caveats, licensing traps, CVEs, or contradictions.
- Defense (Corroborator): presents the strongest verified evidence supporting the claim.
- Final Ruling: assign verdict CORROBORATED, CONTESTED, or REFUTED with a 0-100 confidence score, citing ONLY real source IDs (e.g. S-01) from the evidence list.
${languageDirective}

Respond ONLY with strict JSON matching:
{
  "overallVerdict": "CLEARED" | "CAUTION" | "HIGH RISK",
  "integrityScore": 0-100,
  "executiveSummary": "2-3 sentence authoritative intelligence brief.",
  "keyRedFlag": "Single sharpest risk finding or 'No critical red flags observed.'",
  "riskDimensions": { "technical": 0-100, "security": 0-100, "licensing": 0-100, "transparency": 0-100 },
  "claims": [
    {
      "id": "C-01",
      "category": "Benchmarks",
      "claim": "Exact claim text",
      "verdict": "CORROBORATED" | "CONTESTED" | "REFUTED",
      "confidence": 0-100,
      "prosecutorArgument": "Sharp red-team challenge",
      "defenseArgument": "Strongest corroborating evidence",
      "rulingSummary": "Concise synthesis explaining the final verdict",
      "supportingSourceIds": ["S-01"],
      "contradictingSourceIds": ["S-03"],
      "recommendedAction": "Concrete engineering or procurement next step"
    }
  ]
}`;

  const evidenceCatalog = params.sources
    .map(
      (s) =>
        `[${s.id}] (${s.credibilityTier.toUpperCase()} | ${s.domain} | ${s.publishedDate}) ${s.title}\nSnippet: ${s.snippet}`
    )
    .join("\n\n");

  const claimList = params.extractedClaims
    .map((c) => `${c.id} [${c.category}]: ${c.claim}`)
    .join("\n");

  const userPrompt = `Target Subject: ${params.target}
Entity Type: ${params.entityType}

Claims to Cross-Examine:
${claimList}

Grounded Source Evidence:
${evidenceCatalog}

Produce the structured adversarial due-diligence dossier JSON.`;

  const result = await callNebiusChat({
    apiKey: params.apiKey,
    baseUrl: params.baseUrl || DEFAULT_NEBIUS_BASE_URL,
    model: params.model || DEFAULT_SUPER_MODEL,
    systemPrompt,
    userPrompt,
    temperature: 0.25,
    maxTokens: 9000,
  });

  const parsed = extractJsonObject(result.content) as Partial<SuperAuditOutput>;
  const validSourceIds = new Set(params.sources.map((s) => s.id));

  const claims: ClaimAudit[] = (parsed.claims || []).map((c, idx) => {
    const fallback = params.extractedClaims[idx];
    const verdict =
      c.verdict === "CORROBORATED" || c.verdict === "CONTESTED" || c.verdict === "REFUTED"
        ? c.verdict
        : "CONTESTED";
    return {
      id: c.id || fallback?.id || `C-0${idx + 1}`,
      category: c.category || fallback?.category || "Architecture",
      claim: c.claim || fallback?.claim || "Claim under investigation",
      verdict,
      confidence: Math.min(100, Math.max(0, Number(c.confidence ?? 72))),
      prosecutorArgument:
        c.prosecutorArgument || "Insufficient independent verification for absolute claim.",
      defenseArgument:
        c.defenseArgument || "Primary documentation aligns with parts of the stated capability.",
      rulingSummary:
        c.rulingSummary || "Evidence requires scoped validation prior to production adoption.",
      supportingSourceIds: (c.supportingSourceIds || []).filter((id) => validSourceIds.has(id)),
      contradictingSourceIds: (c.contradictingSourceIds || []).filter((id) =>
        validSourceIds.has(id)
      ),
      recommendedAction:
        c.recommendedAction || "Request reproducible evaluation harness before sign-off.",
    };
  });

  const integrityScore = Math.min(100, Math.max(0, Math.round(Number(parsed.integrityScore ?? 64))));
  const overallVerdict =
    parsed.overallVerdict === "CLEARED" ||
    parsed.overallVerdict === "CAUTION" ||
    parsed.overallVerdict === "HIGH RISK"
      ? parsed.overallVerdict
      : integrityScore >= 78
        ? "CLEARED"
        : integrityScore >= 52
          ? "CAUTION"
          : "HIGH RISK";

  const clampDim = (val: unknown, fallback: number) =>
    Math.min(100, Math.max(0, Math.round(Number(val ?? fallback))));

  return {
    data: {
      overallVerdict,
      integrityScore,
      executiveSummary:
        parsed.executiveSummary ||
        `Adversarial verification completed for ${params.target} across ${claims.length} claims and ${params.sources.length} sources.`,
      keyRedFlag:
        parsed.keyRedFlag ||
        claims.find((c) => c.verdict === "REFUTED")?.rulingSummary ||
        "One or more claims lack independent reproducible benchmarks.",
      riskDimensions: {
        technical: clampDim(parsed.riskDimensions?.technical, integrityScore),
        security: clampDim(parsed.riskDimensions?.security, Math.max(30, integrityScore - 8)),
        licensing: clampDim(parsed.riskDimensions?.licensing, Math.min(95, integrityScore + 6)),
        transparency: clampDim(parsed.riskDimensions?.transparency, Math.max(25, integrityScore - 5)),
      },
      claims,
    },
    rawText: result.content,
    reasoningTrace: result.reasoningTrace,
    modelUsed: result.modelUsed,
    latencyMs: result.latencyMs,
    promptTokens: result.promptTokens,
    completionTokens: result.completionTokens,
    tokensPerSec: result.tokensPerSec,
  };
}

export async function runNemotronFollowUp(params: {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  target: string;
  claim: ClaimAudit;
  sources: SourceEvidence[];
  question: string;
  locale?: "en" | "zh-TW";
}): Promise<{
  answer: string;
  modelUsed: string;
  latencyMs: number;
  tokensPerSec: number;
}> {
  const languageDirective =
    params.locale === "zh-TW"
      ? "Respond concisely in Traditional Chinese (繁體中文，台灣工程與法務專業用語) within 3-5 sharp bullet points or sentences."
      : "Respond concisely in crisp English within 3-5 sharp bullet points or sentences.";

  const systemPrompt = `You are ARBITER's live adversarial follow-up analyst running on NVIDIA Nemotron 3 via Nebius Token Factory.
Answer the investigator's follow-up question grounded strictly in the active claim audit and cited evidence. Be concrete, actionable, and cite source IDs like [S-01] where applicable.
${languageDirective}`;

  const sourceBlock = params.sources
    .map((s) => `[${s.id}] ${s.title} (${s.domain}): ${s.snippet}`)
    .join("\n");

  const userPrompt = `Target: ${params.target}
Claim ${params.claim.id} [${params.claim.verdict}, ${params.claim.confidence}%]: ${params.claim.claim}
Prosecutor: ${params.claim.prosecutorArgument}
Defense: ${params.claim.defenseArgument}
Ruling: ${params.claim.rulingSummary}
Recommended Action: ${params.claim.recommendedAction}

Evidence:
${sourceBlock}

Investigator Question: ${params.question}`;

  const result = await callNebiusChat({
    apiKey: params.apiKey,
    baseUrl: params.baseUrl || DEFAULT_NEBIUS_BASE_URL,
    model: params.model || DEFAULT_NANO_MODEL,
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    maxTokens: 2000,
    jsonMode: false,
    enableThinking: false,
  });

  return {
    answer: result.content,
    modelUsed: result.modelUsed,
    latencyMs: result.latencyMs,
    tokensPerSec: result.tokensPerSec,
  };
}
