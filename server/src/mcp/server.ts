import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

// Phase 2: no tools yet. Tools arrive in Phases 4-5, after authentication (Phase 3).
export function buildMcpServer() {
  return new McpServer({ name: 'job-tracker', version: '0.1.0' });
}
