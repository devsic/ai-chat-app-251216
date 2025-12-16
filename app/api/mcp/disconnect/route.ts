import { NextRequest, NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';

export async function POST(req: NextRequest) {
  try {
    const { serverId } = await req.json();
    
    if (!serverId) {
      return NextResponse.json(
        { error: 'Missing serverId' },
        { status: 400 }
      );
    }

    const manager = getMCPClientManager();
    await manager.disconnect(serverId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('MCP disconnect error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to disconnect from MCP server' },
      { status: 500 }
    );
  }
}

