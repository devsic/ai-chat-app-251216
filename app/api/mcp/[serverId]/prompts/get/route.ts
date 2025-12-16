import { NextRequest, NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params;
    const { name, arguments: args } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: 'Missing prompt name' },
        { status: 400 }
      );
    }

    const manager = getMCPClientManager();
    const client = manager.getClient(serverId);

    if (!client) {
      return NextResponse.json(
        { error: 'Client not connected' },
        { status: 404 }
      );
    }

    const prompt = await client.getPrompt({
      name,
      arguments: args || {},
    });

    return NextResponse.json(prompt);
  } catch (error: any) {
    console.error('MCP get prompt error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get prompt' },
      { status: 500 }
    );
  }
}

