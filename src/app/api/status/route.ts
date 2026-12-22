import { NextResponse } from "next/server";
import {
  DEFAULT_NANO_MODEL,
  DEFAULT_NEBIUS_BASE_URL,
  DEFAULT_SUPER_MODEL,
} from "@/lib/nebius";

export async function GET() {
  return NextResponse.json({
    serverEnv: {
      nebiusConfigured: Boolean(process.env.NEBIUS_API_KEY),
      tavilyConfigured: Boolean(process.env.TAVILY_API_KEY),
      composioConfigured: Boolean(process.env.COMPOSIO_API_KEY),
    },
    defaults: {
      nebiusBaseUrl: DEFAULT_NEBIUS_BASE_URL,
      nanoModel: DEFAULT_NANO_MODEL,
      superModel: DEFAULT_SUPER_MODEL,
    },
  });
}
