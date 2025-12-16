"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResourceInfo } from '@/lib/mcp/types';
import { RefreshCw, BookOpen } from 'lucide-react';

interface ResourcesPanelProps {
  serverId: string;
}

export function ResourcesPanel({ serverId }: ResourcesPanelProps) {
  const [resources, setResources] = useState<ResourceInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loadingResource, setLoadingResource] = useState(false);

  const loadResources = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/mcp/${serverId}/resources`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Failed to load resources (${response.status})`);
      }
      const data = await response.json();
      setResources(data.resources || []);
    } catch (error: any) {
      console.error('Load resources error:', error);
      setResources([]);
      // Don't show alert, just log the error - user can see empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serverId) {
      loadResources();
    }
  }, [serverId]);

  const handleReadResource = async () => {
    if (!selectedResource) return;

    setLoadingResource(true);
    setResult(null);
    try {
      const response = await fetch(`/api/mcp/${serverId}/resources/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uri: selectedResource }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to read resource');
      }

      const data = await response.json();
      setResult(data);
    } catch (error: any) {
      setResult({ error: error.message });
    } finally {
      setLoadingResource(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Resources</h3>
        <Button variant="outline" size="sm" onClick={loadResources} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          새로고침
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
      ) : resources.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">사용 가능한 리소스가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium">리소스 선택</label>
            <select
              value={selectedResource || ''}
              onChange={(e) => {
                setSelectedResource(e.target.value || null);
                setResult(null);
              }}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="">리소스를 선택하세요</option>
              {resources.map((resource) => (
                <option key={resource.uri} value={resource.uri}>
                  {resource.name || resource.uri}
                </option>
              ))}
            </select>

            {selectedResource && (
              <div className="mt-4">
                <Button onClick={handleReadResource} disabled={loadingResource} className="w-full">
                  <BookOpen className="h-4 w-4 mr-2" />
                  읽기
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

