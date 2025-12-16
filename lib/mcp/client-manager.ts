import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { MCPServerConfig } from './types';

class MCPClientManager {
  private clients: Map<string, Client> = new Map();
  private connectionStatus: Map<string, { connected: boolean; error?: string; connectedAt?: number }> = new Map();

  async connect(config: MCPServerConfig): Promise<void> {
    const existingClient = this.clients.get(config.id);
    if (existingClient) {
      // Already connected
      return;
    }

    const client = new Client({
      name: 'mcp-client-app',
      version: '1.0.0',
    });

    try {
      let transport;

      if (config.transport === 'stdio') {
        if (!config.command) {
          throw new Error('STDIO transport requires command');
        }
        transport = new StdioClientTransport({
          command: config.command,
          args: config.args || [],
          env: config.env,
        });
      } else if (config.transport === 'streamableHttp') {
        if (!config.url) {
          throw new Error('Streamable HTTP transport requires URL');
        }
        transport = new StreamableHTTPClientTransport(new URL(config.url));
      } else {
        throw new Error(`Unsupported transport type: ${config.transport}`);
      }

      await client.connect(transport);
      this.clients.set(config.id, client);
      this.connectionStatus.set(config.id, {
        connected: true,
        connectedAt: Date.now(),
      });
    } catch (error: any) {
      this.connectionStatus.set(config.id, {
        connected: false,
        error: error.message || 'Connection failed',
      });
      throw error;
    }
  }

  async disconnect(serverId: string): Promise<void> {
    const client = this.clients.get(serverId);
    if (client) {
      try {
        await client.close();
      } catch (error) {
        console.error(`Error closing client for ${serverId}:`, error);
      }
      this.clients.delete(serverId);
    }
    this.connectionStatus.delete(serverId);
  }

  getClient(serverId: string): Client | undefined {
    return this.clients.get(serverId);
  }

  getConnectionStatus(serverId: string): { connected: boolean; error?: string; connectedAt?: number } | undefined {
    return this.connectionStatus.get(serverId);
  }

  getAllConnectionStatuses(): Map<string, { connected: boolean; error?: string; connectedAt?: number }> {
    return new Map(this.connectionStatus);
  }

  async disconnectAll(): Promise<void> {
    const disconnectPromises = Array.from(this.clients.keys()).map(id => this.disconnect(id));
    await Promise.all(disconnectPromises);
  }
}

// Use Node.js global object for persistence across server instances
declare global {
  // eslint-disable-next-line no-var
  var __mcpClientManager: MCPClientManager | undefined;
}

export function getMCPClientManager(): MCPClientManager {
  // In development, Next.js may restart the server, so we use global to persist
  // In production, this will work across multiple serverless function invocations
  if (typeof global !== 'undefined') {
    if (!global.__mcpClientManager) {
      global.__mcpClientManager = new MCPClientManager();
    }
    return global.__mcpClientManager;
  }
  
  // Fallback for non-Node.js environments (shouldn't happen in Next.js)
  let managerInstance: MCPClientManager | null = null;
  if (!managerInstance) {
    managerInstance = new MCPClientManager();
  }
  return managerInstance;
}

