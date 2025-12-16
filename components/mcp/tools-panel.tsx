"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ToolInfo } from '@/lib/mcp/types';
import { Play, RefreshCw } from 'lucide-react';

interface ToolsPanelProps {
  serverId: string;
}

export function ToolsPanel({ serverId }: ToolsPanelProps) {
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [toolArgs, setToolArgs] = useState<string>('{}');
  const [result, setResult] = useState<any>(null);
  const [executing, setExecuting] = useState(false);

  const loadTools = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/mcp/${serverId}/tools`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Failed to load tools (${response.status})`);
      }
      const data = await response.json();
      setTools(data.tools || []);
    } catch (error: any) {
      console.error('Load tools error:', error);
      setTools([]);
      // Don't show alert, just log the error - user can see empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serverId) {
      loadTools();
    }
  }, [serverId]);

  const handleExecute = async () => {
    if (!selectedTool) return;

    setExecuting(true);
    setResult(null);
    try {
      let args = {};
      try {
        args = JSON.parse(toolArgs);
      } catch (e) {
        throw new Error('Invalid JSON arguments');
      }

      const response = await fetch(`/api/mcp/${serverId}/tools/call`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedTool, arguments: args }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Tool execution failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (error: any) {
      setResult({ error: error.message });
    } finally {
      setExecuting(false);
    }
  };

  const tool = tools.find(t => t.name === selectedTool);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Tools</h3>
        <Button variant="outline" size="sm" onClick={loadTools} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
      ) : tools.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">사용 가능한 도구가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium">도구 선택</label>
            <select
              value={selectedTool || ''}
              onChange={(e) => {
                setSelectedTool(e.target.value || null);
                setToolArgs('{}');
                setResult(null);
              }}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="">도구를 선택하세요</option>
              {tools.map((tool) => (
                <option key={tool.name} value={tool.name}>
                  {tool.name}
                </option>
              ))}
            </select>

            {tool && (
              <div className="mt-4 space-y-2">
                <div>
                  <label className="block text-sm font-medium mb-1">설명</label>
                  <p className="text-sm text-muted-foreground">{tool.description || '설명 없음'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Arguments (JSON)</label>
                  <textarea
                    value={toolArgs}
                    onChange={(e) => setToolArgs(e.target.value)}
                    className="w-full border rounded-md px-3 py-2 font-mono text-sm min-h-[150px]"
                    placeholder='{"key": "value"}'
                  />
                </div>
                <Button onClick={handleExecute} disabled={executing} className="w-full">
                  <Play className="h-4 w-4 mr-2" />
                  실행
                </Button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">결과</label>
            <Card>
              <CardContent className="p-4">
                {result ? (
                  <pre className="text-xs overflow-auto max-h-[500px]">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                ) : (
                  <div className="text-muted-foreground text-sm">결과가 여기에 표시됩니다.</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

