import type { CredibilityTier, SourceEvidence } from "./types";

interface TavilyResultItem {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
  published_date?: string;
}

interface TavilyApiResponse {
  results?: TavilyResultItem[];
}

function classifyDomain(url: string): { domain: string; tier: CredibilityTier } {
  try {
    const parsed = new URL(url);
    const domain = parsed.hostname.replace(/^www\./, "");

    if (
      domain.endsWith(".gov") ||
      domain.endsWith(".edu") ||
      domain.includes("arxiv.org") ||
      domain.includes("github.com") ||
      domain.includes("cve.org") ||
      domain.includes("nvd.nist.gov") ||
      domain.includes("mlcommons.org")
    ) {
      return { domain, tier: "primary" };
    }
    if (
      domain.includes("nvidia.com") ||
      domain.includes("nebius.com") ||
      domain.includes("huggingface.co") ||
      domain.includes("docs.") ||
      domain.includes("engineering") ||
      domain.includes("acm.org") ||
      domain.includes("ieee.org")
    ) {
      return { domain, tier: "technical" };
    }
    if (
      domain.includes("reuters.com") ||
      domain.includes("bloomberg.com") ||
      domain.includes("techcrunch.com") ||
      domain.includes("theinformation.com") ||
      domain.includes("wired.com") ||
      domain.includes("arstechnica.com") ||
      domain.includes("theregister.com")
    ) {
      return { domain, tier: "press" };
    }
    return { domain, tier: "community" };
  } catch {
    return { domain: "web-source", tier: "community" };
  }
}

async function queryTavilySingle(apiKey: string, query: string, maxResults = 5): Promise<TavilyResultItem[]> {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "advanced",
      max_results: maxResults,
      include_answer: false,
      include_raw_content: false,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Tavily Search error (${res.status}): ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as TavilyApiResponse;
  return data.results || [];
}

export async function runTavilyReconnaissance(params: {
  apiKey: string;
  target: string;
  entityType: string;
  claimsContext?: string;
}): Promise<{ sources: SourceEvidence[]; latencyMs: number; queriesRun: string[] }> {
  const startedAt = performance.now();

  const queriesRun = [
    `${params.target} technical architecture benchmarks documentation`,
    `${params.target} security vulnerability CVE license criticism independent review`,
  ];

  if (params.claimsContext && params.claimsContext.trim().length > 16) {
    queriesRun.push(`${params.target} ${params.claimsContext.slice(0, 120)}`);
  }

  const settled = await Promise.allSettled(
    queriesRun.map((q) => queryTavilySingle(params.apiKey, q, 4))
  );

  const seenUrls = new Set<string>();
  const collected: SourceEvidence[] = [];

  for (const outcome of settled) {
    if (outcome.status !== "fulfilled") continue;
    for (const item of outcome.value) {
      if (!item.url || seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      const { domain, tier } = classifyDomain(item.url);
      collected.push({
        id: `S-${String(collected.length + 1).padStart(2, "0")}`,
        title: (item.title || domain).trim(),
        url: item.url,
        domain,
        publishedDate: item.published_date || "2026-Q4",
        snippet: (item.content || "Retrieved via Tavily Search.").trim().slice(0, 420),
        credibilityTier: tier,
        relevanceScore: Math.round(Math.min(1, Math.max(0.4, item.score ?? 0.78)) * 100),
      });
    }
  }

  if (collected.length === 0) {
    const firstError = settled.find((s) => s.status === "rejected");
    if (firstError && firstError.status === "rejected") {
      throw firstError.reason;
    }
  }

  const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  return { sources: collected.slice(0, 9), latencyMs, queriesRun };
}
