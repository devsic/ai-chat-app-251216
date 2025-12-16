import { MCPServerConfig } from './types';

const STORAGE_KEY = 'mcp-servers';
const AUTO_CONNECT_KEY = 'mcp-auto-connect';

export function loadServers(): MCPServerConfig[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as MCPServerConfig[];
  } catch (error) {
    console.error('Failed to load MCP servers from localStorage:', error);
    return [];
  }
}

export function saveServers(servers: MCPServerConfig[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(servers));
  } catch (error) {
    console.error('Failed to save MCP servers to localStorage:', error);
  }
}

export function addServer(server: MCPServerConfig): void {
  const servers = loadServers();
  servers.push(server);
  saveServers(servers);
}

export function updateServer(serverId: string, updates: Partial<MCPServerConfig>): void {
  const servers = loadServers();
  const index = servers.findIndex(s => s.id === serverId);
  if (index >= 0) {
    servers[index] = { ...servers[index], ...updates, updatedAt: Date.now() };
    saveServers(servers);
  }
}

export function deleteServer(serverId: string): void {
  const servers = loadServers();
  const filtered = servers.filter(s => s.id !== serverId);
  saveServers(filtered);
}

export function getServer(serverId: string): MCPServerConfig | undefined {
  const servers = loadServers();
  return servers.find(s => s.id === serverId);
}

export function exportServers(): string {
  const servers = loadServers();
  return JSON.stringify(servers, null, 2);
}

export function importServers(json: string): MCPServerConfig[] {
  try {
    const servers = JSON.parse(json) as MCPServerConfig[];
    // Validate and add timestamps if missing
    const validated = servers.map(s => ({
      ...s,
      createdAt: s.createdAt || Date.now(),
      updatedAt: s.updatedAt || Date.now(),
    }));
    saveServers(validated);
    return validated;
  } catch (error) {
    console.error('Failed to import MCP servers:', error);
    throw new Error('Invalid JSON format');
  }
}

// Auto-connect management
export function getAutoConnectServers(): string[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(AUTO_CONNECT_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as string[];
  } catch (error) {
    console.error('Failed to load auto-connect servers:', error);
    return [];
  }
}

export function setAutoConnect(serverId: string, autoConnect: boolean): void {
  if (typeof window === 'undefined') return;
  
  try {
    const current = getAutoConnectServers();
    if (autoConnect) {
      if (!current.includes(serverId)) {
        current.push(serverId);
        localStorage.setItem(AUTO_CONNECT_KEY, JSON.stringify(current));
      }
    } else {
      const filtered = current.filter(id => id !== serverId);
      localStorage.setItem(AUTO_CONNECT_KEY, JSON.stringify(filtered));
    }
  } catch (error) {
    console.error('Failed to set auto-connect:', error);
  }
}

export function isAutoConnect(serverId: string): boolean {
  const autoConnectServers = getAutoConnectServers();
  return autoConnectServers.includes(serverId);
}

