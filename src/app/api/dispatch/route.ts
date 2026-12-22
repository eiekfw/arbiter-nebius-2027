import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { executeComposioDispatch } from "@/lib/composio";

const dispatchSchema = z.object({
  channel: z.enum(["github", "notion", "slack"]),
  draft: z.object({
    channel: z.enum(["github", "notion", "slack"]),
    composioAction: z.string().min(1),
    title: z.string().min(1),
    targetHint: z.string(),
    body: z.string().min(1),
  }),
  targetRepoOrChannel: z.string().optional(),
  composioApiKey: z.string().optional(),
  composioEntityId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = dispatchSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid dispatch payload." },
      { status: 400 }
    );
  }

  try {
    const result = await executeComposioDispatch(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Composio dispatch failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
