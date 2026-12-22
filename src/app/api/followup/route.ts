import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_NANO_MODEL,
  DEFAULT_NEBIUS_BASE_URL,
  runNemotronFollowUp,
} from "@/lib/nebius";

const followUpSchema = z.object({
  target: z.string().min(1),
  question: z.string().trim().min(3, "Please enter a follow-up question.").max(600),
  locale: z.enum(["en", "zh-TW"]).default("en"),
  forceDemo: z.boolean().optional(),
  claim: z.object({
    id: z.string(),
    category: z.enum(["Architecture", "Benchmarks", "Security", "Licensing", "Commercial"]),
    claim: z.string(),
    verdict: z.enum(["CORROBORATED", "CONTESTED", "REFUTED"]),
    confidence: z.number(),
    prosecutorArgument: z.string(),
    defenseArgument: z.string(),
    rulingSummary: z.string(),
    supportingSourceIds: z.array(z.string()),
    contradictingSourceIds: z.array(z.string()),
    recommendedAction: z.string(),
  }),
  sources: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      url: z.string(),
      domain: z.string(),
      publishedDate: z.string(),
      snippet: z.string(),
      credibilityTier: z.enum(["primary", "technical", "press", "community"]),
      relevanceScore: z.number(),
    })
  ),
  runtimeConfig: z
    .object({
      nebiusApiKey: z.string().optional(),
      nebiusBaseUrl: z.string().optional(),
      nanoModel: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = followUpSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid follow-up request." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const apiKey = input.forceDemo
    ? ""
    : input.runtimeConfig?.nebiusApiKey?.trim() || process.env.NEBIUS_API_KEY || "";

  if (!apiKey) {
    const refTag =
      input.claim.contradictingSourceIds[0] ||
      input.claim.supportingSourceIds[0] ||
      input.sources[0]?.id ||
      "S-01";

    const simulatedAnswer =
      input.locale === "zh-TW"
        ? `針對 ${input.claim.id}（${input.claim.verdict}）之追問分析（模擬模式，填入 NEBIUS_API_KEY 可即時呼叫 Nemotron 3 Nano）：\n• 關鍵驗證焦點：依據 [${refTag}]，建議要求供應商提供可重現之獨立測試紀錄與完整條款原文。\n• 具體落地做法：${input.claim.recommendedAction}\n• 風險控管建議：在正式簽約或合併至生產環境前，將此項列為必過閘門（Go / No-Go Gate）。`
        : `Grounded follow-up on ${input.claim.id} (${input.claim.verdict}) [Simulated — add NEBIUS_API_KEY for live Nemotron 3 Nano]:\n• Primary verification target: Cite [${refTag}] directly and request reproducible artifacts or raw license/compliance schedules.\n• Immediate engineering step: ${input.claim.recommendedAction}\n• Governance gate: Require written sign-off before moving ${input.target} past staging.`;

    return NextResponse.json({
      mode: "simulated",
      modelUsed: input.runtimeConfig?.nanoModel || DEFAULT_NANO_MODEL,
      latencyMs: 280,
      tokensPerSec: 392.4,
      answer: simulatedAnswer,
    });
  }

  try {
    const res = await runNemotronFollowUp({
      apiKey,
      baseUrl: input.runtimeConfig?.nebiusBaseUrl || DEFAULT_NEBIUS_BASE_URL,
      model: input.runtimeConfig?.nanoModel || DEFAULT_NANO_MODEL,
      target: input.target,
      claim: input.claim,
      sources: input.sources,
      question: input.question,
      locale: input.locale,
    });

    return NextResponse.json({
      mode: "live",
      ...res,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Follow-up inference failed." },
      { status: 502 }
    );
  }
}
