import { corsPreflight, jsonResponse } from "@/lib/agent/api";
import { buildMcpDiscovery } from "@/lib/agent/discovery";

export const dynamic = "force-static";
export const OPTIONS = corsPreflight;

/** MCP discovery document pointing to the server card — see lib/agent/discovery.ts. */
export function GET() {
  return jsonResponse(buildMcpDiscovery());
}
