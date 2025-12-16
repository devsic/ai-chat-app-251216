"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { MCPServerConfig, MCPConnectionStatus, MCPServerWithStatus } from './types';
import { 
  loadServers, 
  saveServers, 
  addServer, 
  updateServer, 
  deleteServer,
  exportServers,
  importServers,
  getAutoConnectServers,
  setAutoConnect,
  isAutoConnect
} from './storage';

interface MCPContextType {
  servers: MCPServerWithStatus[];
  addServer: (server: Omit<MCPServerConfig, 'createdAt' | 'updatedAt'>) => void;
  updateServer: (serverId: string, updates: Partial<MCPServerConfig>) => void;
  removeServer: (serverId: string) => void;
  connectServer: (serverId: string) => Promise<void>;
  disconnectServer: (serverId: string) => Promise<void>;
  refreshStatus: () => Promise<void>;
  exportConfig: () => string;
  importConfig: (json: string) => void;
}

const MCPContext = createContext<MCPContextType | undefined>(undefined);

export function MCPProvider({ children }: { children: React.ReactNode }) {
  const [servers, setServers] = useState<MCPServerWithStatus[]>([]);

  const loadAndSync = useCallback(async () => {
    const configs = loadServers();
    
    // Fetch connection status from API
    try {
      const statusRes = await fetch('/api/mcp/status');
      const statuses: Record<string, MCPConnectionStatus> = await statusRes.json();
      
      const serversWithStatus: MCPServerWithStatus[] = configs.map(config => ({
        ...config,
        status: statuses[config.id] || {
          serverId: config.id,
          connected: false,
        },
      }));
      
      setServers(serversWithStatus);
    } catch (error) {
      console.error('Failed to fetch connection status:', error);
      // Fallback to configs without status
      setServers(configs.map(config => ({
        ...config,
        status: {
          serverId: config.id,
          connected: false,
        },
      })));
    }
  }, []);

  // Auto-reconnect on mount
  useEffect(() => {
    const autoReconnect = async () => {
      const configs = loadServers();
      const autoConnectServerIds = getAutoConnectServers();
      
      // Check server status first
      await loadAndSync();
      
      // Reconnect servers that should be auto-connected but are not connected
      for (const serverId of autoConnectServerIds) {
        const server = configs.find(s => s.id === serverId);
        if (!server) {
          // Server was deleted, remove from auto-connect list
          setAutoConnect(serverId, false);
          continue;
        }
        
        // Check if already connected
        const statusRes = await fetch('/api/mcp/status');
        const statuses: Record<string, MCPConnectionStatus> = await statusRes.json();
        const isConnected = statuses[serverId]?.connected || false;
        
        if (!isConnected) {
          try {
            const response = await fetch('/api/mcp/connect', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(server),
            });
            
            if (!response.ok) {
              const error = await response.json();
              console.warn(`Failed to auto-reconnect server ${server.name}:`, error.error);
              // If auto-reconnect fails, remove from auto-connect list
              setAutoConnect(serverId, false);
            }
          } catch (error: any) {
            console.error(`Error auto-reconnecting server ${server.name}:`, error);
            // If auto-reconnect fails, remove from auto-connect list
            setAutoConnect(serverId, false);
          }
        }
      }
      
      // Refresh status after reconnection attempts
      await loadAndSync();
    };
    
    autoReconnect();
  }, []); // Only run on mount

  useEffect(() => {
    loadAndSync();
    
    // Poll for status updates every 5 seconds
    const interval = setInterval(loadAndSync, 5000);
    return () => clearInterval(interval);
  }, [loadAndSync]);

  const handleAddServer = useCallback((server: Omit<MCPServerConfig, 'createdAt' | 'updatedAt'>) => {
    const now = Date.now();
    const newServer: MCPServerConfig = {
      ...server,
      createdAt: now,
      updatedAt: now,
    };
    addServer(newServer);
    loadAndSync();
  }, [loadAndSync]);

  const handleUpdateServer = useCallback((serverId: string, updates: Partial<MCPServerConfig>) => {
    updateServer(serverId, updates);
    loadAndSync();
  }, [loadAndSync]);

  const handleRemoveServer = useCallback((serverId: string) => {
    // Remove from auto-connect list if exists
    setAutoConnect(serverId, false);
    deleteServer(serverId);
    loadAndSync();
  }, [loadAndSync]);

  const handleConnectServer = useCallback(async (serverId: string) => {
    const server = servers.find(s => s.id === serverId);
    if (!server) {
      throw new Error('Server not found');
    }

    try {
      const response = await fetch('/api/mcp/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(server),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to connect');
      }

      // Set auto-connect flag on successful connection
      setAutoConnect(serverId, true);
      
      await loadAndSync();
    } catch (error: any) {
      console.error('Connect error:', error);
      throw error;
    }
  }, [servers, loadAndSync]);

  const handleDisconnectServer = useCallback(async (serverId: string) => {
    try {
      const response = await fetch('/api/mcp/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to disconnect');
      }

      // Remove auto-connect flag on disconnect
      setAutoConnect(serverId, false);
      
      await loadAndSync();
    } catch (error: any) {
      console.error('Disconnect error:', error);
      throw error;
    }
  }, [loadAndSync]);

  const handleExportConfig = useCallback(() => {
    return exportServers();
  }, []);

  const handleImportConfig = useCallback((json: string) => {
    importServers(json);
    loadAndSync();
  }, [loadAndSync]);

  return (
    <MCPContext.Provider
      value={{
        servers,
        addServer: handleAddServer,
        updateServer: handleUpdateServer,
        removeServer: handleRemoveServer,
        connectServer: handleConnectServer,
        disconnectServer: handleDisconnectServer,
        refreshStatus: loadAndSync,
        exportConfig: handleExportConfig,
        importConfig: handleImportConfig,
      }}
    >
      {children}
    </MCPContext.Provider>
  );
}

export function useMCP() {
  const context = useContext(MCPContext);
  if (context === undefined) {
    throw new Error('useMCP must be used within MCPProvider');
  }
  return context;
}

