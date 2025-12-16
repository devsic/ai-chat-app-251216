"use client";

import { useState } from 'react';
import { MCPProvider, useMCP } from '@/lib/mcp/mcp-context';
import { ServerList } from '@/components/mcp/server-list';
import { ServerForm } from '@/components/mcp/server-form';
import { ToolsPanel } from '@/components/mcp/tools-panel';
import { PromptsPanel } from '@/components/mcp/prompts-panel';
import { ResourcesPanel } from '@/components/mcp/resources-panel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload, Plus, Settings } from 'lucide-react';
import Link from 'next/link';

function MCPServersPageContent() {
  const { servers, addServer, exportConfig, importConfig, connectServer } = useMCP();
  const [showForm, setShowForm] = useState(false);
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tools' | 'prompts' | 'resources'>('tools');

  const connectedServer = servers.find(s => s.id === selectedServerId && s.status.connected);

  const handleExport = () => {
    const json = exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcp-servers-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const json = event.target?.result as string;
            importConfig(json);
            alert('설정이 가져와졌습니다.');
          } catch (error: any) {
            alert(`가져오기 실패: ${error.message}`);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  if (showForm) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-4">
          <Button variant="outline" onClick={() => setShowForm(false)}>
            ← 목록으로
          </Button>
        </div>
        <ServerForm
          onSubmit={(server) => {
            addServer(server);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">MCP 서버 관리</h1>
          <p className="text-muted-foreground mt-1">Model Context Protocol 서버를 등록하고 관리하세요</p>
        </div>
        <div className="flex gap-2">
          <Link href="/">
            <Button variant="outline">채팅으로</Button>
          </Link>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            내보내기
          </Button>
          <Button variant="outline" onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" />
            가져오기
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            서버 추가
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>서버 목록</CardTitle>
            </CardHeader>
            <CardContent>
              <ServerList 
                selectedServerId={selectedServerId}
                onSelectServer={setSelectedServerId}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>서버 기능</CardTitle>
                {connectedServer && (
                  <div className="flex gap-2">
                    <Button
                      variant={activeTab === 'tools' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setActiveTab('tools')}
                    >
                      Tools
                    </Button>
                    <Button
                      variant={activeTab === 'prompts' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setActiveTab('prompts')}
                    >
                      Prompts
                    </Button>
                    <Button
                      variant={activeTab === 'resources' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setActiveTab('resources')}
                    >
                      Resources
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!selectedServerId ? (
                <div className="text-center py-8 text-muted-foreground">
                  서버를 선택하고 연결하세요
                </div>
              ) : !connectedServer ? (
                <div className="text-center py-8 text-muted-foreground">
                  서버를 연결해야 기능을 사용할 수 있습니다
                  <div className="mt-4">
                    <Button 
                      onClick={async () => {
                        try {
                          await connectServer(selectedServerId);
                        } catch (error: any) {
                          alert(`연결 실패: ${error.message}`);
                        }
                      }}
                    >
                      연결하기
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {activeTab === 'tools' && <ToolsPanel serverId={selectedServerId} />}
                  {activeTab === 'prompts' && <PromptsPanel serverId={selectedServerId} />}
                  {activeTab === 'resources' && <ResourcesPanel serverId={selectedServerId} />}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function MCPServersPage() {
  return (
    <MCPProvider>
      <MCPServersPageContent />
    </MCPProvider>
  );
}

