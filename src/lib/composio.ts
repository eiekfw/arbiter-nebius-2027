import type { DispatchDraft, DispatchRequest, DispatchResponse, DossierReport } from "./types";

export function buildDispatchDrafts(
  report: Pick<
    DossierReport,
    "caseId" | "target" | "overallVerdict" | "integrityScore" | "executiveSummary" | "keyRedFlag" | "claims" | "sources"
  >
): DossierReport["dispatchDrafts"] {
  const refutedCount = report.claims.filter((c) => c.verdict === "REFUTED").length;
  const contestedCount = report.claims.filter((c) => c.verdict === "CONTESTED").length;

  const claimsMarkdown = report.claims
    .map(
      (c) =>
        `- **${c.id} [${c.verdict}]** (${c.category}, ${c.confidence}% conf.) — ${c.claim}\n  - Ruling: ${c.rulingSummary}\n  - Action: ${c.recommendedAction}`
    )
    .join("\n");

  const sourcesMarkdown = report.sources
    .slice(0, 5)
    .map((s) => `- [${s.id}] ${s.title} (${s.domain}) — ${s.url}`)
    .join("\n");

  const github: DispatchDraft = {
    channel: "github",
    composioAction: "GITHUB_CREATE_AN_ISSUE",
    title: `[ARBITER ${report.overallVerdict}] Due-Diligence Audit: ${report.target} (Score ${report.integrityScore}/100)`,
    targetHint: "owner/repo (e.g. acme-sec/vendor-reviews)",
    body: `## Automated Intelligence Dossier — ${report.caseId}

**Target:** ${report.target}
**Verdict:** \`${report.overallVerdict}\` · **Integrity Index:** \`${report.integrityScore}/100\`
**Pipeline:** Tavily Live Search -> NVIDIA Nemotron 3 Nano -> NVIDIA Nemotron 3 Super 120B (Nebius Token Factory)

### Executive Brief
${report.executiveSummary}

### Primary Red Flag
> ${report.keyRedFlag}

### Claim-by-Claim Cross-Examination (${refutedCount} refuted, ${contestedCount} contested)
${claimsMarkdown}

### Primary Evidence Citations
${sourcesMarkdown}`,
  };

  const notion: DispatchDraft = {
    channel: "notion",
    composioAction: "NOTION_CREATE_NOTION_PAGE",
    title: `Due-Diligence Dossier · ${report.target} (${report.caseId})`,
    targetHint: "Notion Parent Page ID or Security Workspace",
    body: `# ${report.target} — ${report.overallVerdict} (${report.integrityScore}/100)

${report.executiveSummary}

## Key Red Flag
${report.keyRedFlag}

## Verified & Contested Claims
${claimsMarkdown}

## Sources
${sourcesMarkdown}`,
  };

  const slack: DispatchDraft = {
    channel: "slack",
    composioAction: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
    title: `Security & Procurement Alert — ${report.target}`,
    targetHint: "#security-due-diligence",
    body: `*[ARBITER ${report.caseId}] ${report.overallVerdict}* | Integrity Score: *${report.integrityScore}/100*
Target: *${report.target}*
Red Flag: ${report.keyRedFlag}
Breakdown: ${refutedCount} Refuted / ${contestedCount} Contested / ${report.claims.length - refutedCount - contestedCount} Corroborated
Audited via Nebius Token Factory (NVIDIA Nemotron 3 Nano + Super 120B) & Tavily.`,
  };

  return { github, notion, slack };
}

export async function executeComposioDispatch(
  req: DispatchRequest
): Promise<DispatchResponse> {
  const apiKey = req.composioApiKey || process.env.COMPOSIO_API_KEY;
  const entityId = req.composioEntityId || process.env.COMPOSIO_ENTITY_ID || "default";
  const timestamp = new Date().toISOString();

  const buildInputPayload = (): Record<string, unknown> => {
    if (req.channel === "github") {
      const [owner = "org", repo = "security-audits"] = (
        req.targetRepoOrChannel || "acme-sec/vendor-reviews"
      )
        .replace(/^https?:\/\/github\.com\//, "")
        .split("/");
      return {
        owner,
        repo,
        title: req.draft.title,
        body: req.draft.body,
        labels: ["arbiter-audit", "due-diligence"],
      };
    }
    if (req.channel === "notion") {
      return {
        parent_id: req.targetRepoOrChannel || "workspace-due-diligence-db",
        title: req.draft.title,
        content: req.draft.body,
      };
    }
    return {
      channel: req.targetRepoOrChannel || "#security-due-diligence",
      text: req.draft.body,
    };
  };

  const inputPayload = buildInputPayload();

  if (!apiKey) {
    return {
      ok: true,
      mode: "simulated",
      action: req.draft.composioAction,
      timestamp,
      referenceId: `SIM-${req.channel.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      summary: `Simulated Composio execution for ${req.draft.composioAction}. Add COMPOSIO_API_KEY in API settings to execute live OAuth tool calls.`,
      rawPayload: {
        endpoint: `https://backend.composio.dev/api/v2/actions/${req.draft.composioAction}/execute`,
        entityId,
        input: inputPayload,
      },
    };
  }

  const endpoint = `https://backend.composio.dev/api/v2/actions/${req.draft.composioAction}/execute`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      entityId,
      input: inputPayload,
    }),
    signal: AbortSignal.timeout(20000),
  });

  const responseData = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(
      `Composio API returned ${res.status}: ${JSON.stringify(responseData).slice(0, 220)}`
    );
  }

  return {
    ok: true,
    mode: "live",
    action: req.draft.composioAction,
    timestamp,
    referenceId: String(responseData.execution_id || responseData.id || `CMP-${Date.now()}`),
    summary: `Dispatched live via Composio (${req.draft.composioAction}) for entity "${entityId}".`,
    rawPayload: responseData,
  };
}
