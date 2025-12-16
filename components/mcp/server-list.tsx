"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMCP } from '@/lib/mcp/mcp-context';
import { MCPServerWithStatus } from '@/lib/mcp/types';
import { ServerForm } from './server-form';
import { Trash2, Plug, PlugZap, Edit } from 'lucide-react';

interface ServerListProps {
  selectedServerId?: string | null;
  onSelectServer?: (serverId: string) => void;
}

export function ServerList({ selectedServerId, onSelectServer }: ServerListProps) {
  const { servers, removeServer, connectServer, disconnectServer, updateServer } = useMCP();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const handleConnect = async (server: MCPServerWithStatus) => {
    if (server.status.connected) {
      try {
        setConnectingId(server.id);
        await disconnectServer(server.id);
      } finally {
        setConnectingId(null);
      }
    } else {
      try {
        setConnectingId(server.id);
        await connectServer(server.id);
      } catch (error: any) {
        alert(`연결 실패: ${error.message}`);
      } finally {
        setConnectingId(null);
      }
    }
  };

  const handleDelete = (serverId: string) => {
    if (confirm('이 서버를 삭제하시겠습니까?')) {
      if (servers.find(s => s.id === serverId)?.status.connected) {
        disconnectServer(serverId).finally(() => {
          removeServer(serverId);
        });
      } else {
        removeServer(serverId);
      }
    }
  };

  if (editingId) {
    const server = servers.find(s => s.id === editingId);
    return (
      <ServerForm
        initialData={server}
        onSubmit={(updated) => {
          if (server) {
            updateServer(server.id, updated);
          }
          setEditingId(null);
        }}
        onCancel={() => setEditingId(null)}
      />
    );
  }

  if (servers.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          등록된 MCP 서버가 없습니다.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {servers.map((server) => (
        <Card 
          key={server.id}
          className={`cursor-pointer transition-colors ${selectedServerId === server.id ? 'border-primary border-2' : 'hover:border-primary/50'}`}
          onClick={() => onSelectServer?.(server.id)}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{server.name}</CardTitle>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    server.status.connected
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {server.status.connected ? '연결됨' : '연결 안 됨'}
                </span>
              </div>
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setEditingId(server.id)}
                  title="수정"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant={server.status.connected ? 'destructive' : 'default'}
                  size="icon"
                  onClick={() => handleConnect(server)}
                  disabled={connectingId === server.id}
                  title={server.status.connected ? '연결 해제' : '연결'}
                >
                  {server.status.connected ? (
                    <PlugZap className="h-4 w-4" />
                  ) : (
                    <Plug className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleDelete(server.id)}
                  title="삭제"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">Transport:</span> {server.transport}
              </div>
              {server.transport === 'stdio' && (
                <>
                  <div>
                    <span className="font-medium">Command:</span> {server.command}
                  </div>
                  {server.args && server.args.length > 0 && (
                    <div>
                      <span className="font-medium">Args:</span> {server.args.join(' ')}
                    </div>
                  )}
                </>
              )}
              {server.transport === 'streamableHttp' && (
                <div>
                  <span className="font-medium">URL:</span> {server.url}
                </div>
              )}
              {server.status.error && (
                <div className="text-red-600 text-xs">
                  오류: {server.status.error}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

