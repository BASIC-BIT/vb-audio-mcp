import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

interface ToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
}
type ToolHandler = (args: Record<string, unknown>) => Promise<ToolResult>;

export function toolHandler(register: (server: McpServer) => void, toolName: string): ToolHandler {
  let selected: ToolHandler | undefined;
  register({
    registerTool(name: string, _config: unknown, handler: ToolHandler) {
      if (name === toolName) selected = handler;
    },
  } as unknown as McpServer);
  if (!selected) throw new Error(toolName + ' handler was not registered');
  return selected;
}
