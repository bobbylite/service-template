/**
 * TODO(#follow-up): typed client for MCP tool discovery + invocation against
 * the backend's `/mcp` mount (see `src/app/mcp/tools.py` server-side). Not
 * wired into any feature yet — the admin dashboard's "discovered tools"
 * panel is follow-up work. Kept as a seam so that feature lands here without
 * touching components/ or features/.
 */
export interface McpToolSchema {
  name: string;
  description: string;
  inputSchema: unknown;
}
