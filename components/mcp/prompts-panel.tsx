"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PromptInfo } from '@/lib/mcp/types';
import { RefreshCw, FileText } from 'lucide-react';

interface PromptsPanelProps {
  serverId: string;
}

export function PromptsPanel({ serverId }: PromptsPanelProps) {
  const [prompts, setPrompts] = useState<PromptInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [promptArgs, setPromptArgs] = useState<string>('{}');
  const [result, setResult] = useState<any>(null);
  const [loadingPrompt, setLoadingPrompt] = useState(false);

  const loadPrompts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/mcp/${serverId}/prompts`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Failed to load prompts (${response.status})`);
      }
      const data = await response.json();
      setPrompts(data.prompts || []);
    } catch (error: any) {
      console.error('Load prompts error:', error);
      setPrompts([]);
      // Don't show alert, just log the error - user can see empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serverId) {
      loadPrompts();
    }
  }, [serverId]);

  const handleGetPrompt = async () => {
    if (!selectedPrompt) return;

    setLoadingPrompt(true);
    setResult(null);
    try {
      let args = {};
      try {
        args = JSON.parse(promptArgs);
      } catch (e) {
        throw new Error('Invalid JSON arguments');
      }

      const response = await fetch(`/api/mcp/${serverId}/prompts/get`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedPrompt, arguments: args }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get prompt');
      }

      const data = await response.json();
      setResult(data);
    } catch (error: any) {
      setResult({ error: error.message });
    } finally {
      setLoadingPrompt(false);
    }
  };

  const prompt = prompts.find(p => p.name === selectedPrompt);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Prompts</h3>
        <Button variant="outline" size="sm" onClick={loadPrompts} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">사용 가능한 프롬프트가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium">프롬프트 선택</label>
            <select
              value={selectedPrompt || ''}
              onChange={(e) => {
                setSelectedPrompt(e.target.value || null);
                setPromptArgs('{}');
                setResult(null);
              }}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="">프롬프트를 선택하세요</option>
              {prompts.map((prompt) => (
                <option key={prompt.name} value={prompt.name}>
                  {prompt.name}
                </option>
              ))}
            </select>

            {prompt && (
              <div className="mt-4 space-y-2">
                <div>
                  <label className="block text-sm font-medium mb-1">설명</label>
                  <p className="text-sm text-muted-foreground">{prompt.description || '설명 없음'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Arguments (JSON)</label>
                  <textarea
                    value={promptArgs}
                    onChange={(e) => setPromptArgs(e.target.value)}
                    className="w-full border rounded-md px-3 py-2 font-mono text-sm min-h-[150px]"
                    placeholder='{"key": "value"}'
                  />
                </div>
                <Button onClick={handleGetPrompt} disabled={loadingPrompt} className="w-full">
                  <FileText className="h-4 w-4 mr-2" />
                  가져오기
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

