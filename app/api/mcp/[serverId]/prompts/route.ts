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

    const prompts = await client.listPrompts();
    return NextResponse.json(prompts);
  } catch (error: any) {
    console.error('MCP list prompts error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list prompts' },
      { status: 500 }
    );
  }
}

