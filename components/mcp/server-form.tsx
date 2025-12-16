"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MCPServerConfig, TransportType } from '@/lib/mcp/types';

interface ServerFormProps {
  onSubmit: (server: Omit<MCPServerConfig, 'createdAt' | 'updatedAt'>) => void;
  onCancel?: () => void;
  initialData?: Partial<MCPServerConfig>;
}

export function ServerForm({ onSubmit, onCancel, initialData }: ServerFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [transport, setTransport] = useState<TransportType>(initialData?.transport || 'stdio');
  const [command, setCommand] = useState(initialData?.command || '');
  const [args, setArgs] = useState(initialData?.args?.join(' ') || '');
  const [env, setEnv] = useState(
    initialData?.env ? Object.entries(initialData.env).map(([k, v]) => `${k}=${v}`).join('\n') : ''
  );
  const [url, setUrl] = useState(initialData?.url || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const serverId = initialData?.id || `mcp-${Date.now()}`;
    const baseConfig: Omit<MCPServerConfig, 'createdAt' | 'updatedAt'> = {
      id: serverId,
      name,
      transport,
    };

    if (transport === 'stdio') {
      onSubmit({
        ...baseConfig,
        command,
        args: args.trim() ? args.trim().split(/\s+/) : undefined,
        env: env.trim()
          ? Object.fromEntries(
              env
                .trim()
                .split('\n')
                .map(line => {
                  const [key, ...valueParts] = line.split('=');
                  return [key.trim(), valueParts.join('=').trim()];
                })
                .filter(([k]) => k)
            )
          : undefined,
      });
    } else {
      onSubmit({
        ...baseConfig,
        url,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? '서버 수정' : '새 MCP 서버 등록'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">서버 이름</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: My MCP Server"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Transport 방식</label>
            <select
              value={transport}
              onChange={(e) => setTransport(e.target.value as TransportType)}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="stdio">STDIO</option>
              <option value="streamableHttp">Streamable HTTP</option>
            </select>
          </div>

          {transport === 'stdio' ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Command</label>
                <Input
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  placeholder="예: node"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Arguments (공백으로 구분)</label>
                <Input
                  value={args}
                  onChange={(e) => setArgs(e.target.value)}
                  placeholder="예: server.js --port 3000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Environment Variables (한 줄에 하나씩 KEY=VALUE)</label>
                <textarea
                  value={env}
                  onChange={(e) => setEnv(e.target.value)}
                  placeholder="예: API_KEY=xxx&#10;PORT=3000"
                  className="w-full border rounded-md px-3 py-2 min-h-[100px] font-mono text-sm"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1">URL</label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="예: http://localhost:3000/mcp"
                required
              />
            </div>
          )}

          <div className="flex gap-2 justify-end">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                취소
              </Button>
            )}
            <Button type="submit">저장</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

