import { NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';

export async function GET() {
  try {
    const manager = getMCPClientManager();
    const statuses = manager.getAllConnectionStatuses();
    
    const result: Record<string, { connected: boolean; error?: string; connectedAt?: number }> = {};
    statuses.forEach((status, serverId) => {
      result[serverId] = status;
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('MCP status error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get connection status' },
      { status: 500 }
    );
  }
}

