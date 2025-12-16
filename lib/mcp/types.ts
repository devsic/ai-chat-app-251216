export type TransportType = 'stdio' | 'streamableHttp';

export interface MCPServerConfig {
  id: string;
  name: string;
  transport: TransportType;
  // STDIO transport options
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  // Streamable HTTP transport options
  url?: string;
  // Metadata
  createdAt: number;
  updatedAt: number;
  // Auto-connect on page load
  autoConnect?: boolean;
}

export interface MCPConnectionStatus {
  serverId: string;
  connected: boolean;
  error?: string;
  connectedAt?: number;
}

export interface MCPServerWithStatus extends MCPServerConfig {
  status: MCPConnectionStatus;
}

export interface ToolInfo {
  name: string;
  description?: string;
  inputSchema?: any;
}

export interface PromptInfo {
  name: string;
  description?: string;
  arguments?: any[];
}

export interface ResourceInfo {
  uri: string;
  name?: string;
  description?: string;
  mimeType?: string;
}

