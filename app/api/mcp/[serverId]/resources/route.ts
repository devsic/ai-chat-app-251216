import { NextRequest, NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params;
    const manager = getMCPClientManager();
    const client = manager.getClient(serverId);

    if (!client) {
      return NextResponse.json(
        { error: 'Client not connected' },
        { status: 404 }
      );
    }

    const resources = await client.listResources();
    return NextResponse.json(resources);
  } catch (error: any) {
    console.error('MCP list resources error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list resources' },
      { status: 500 }
    );
  }
}

