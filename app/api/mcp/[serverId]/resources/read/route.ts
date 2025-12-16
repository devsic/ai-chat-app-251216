import { NextRequest, NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params;
    const { uri } = await req.json();

    if (!uri) {
      return NextResponse.json(
        { error: 'Missing resource URI' },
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

    const resource = await client.readResource({ uri });
    return NextResponse.json(resource);
  } catch (error: any) {
    console.error('MCP read resource error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to read resource' },
      { status: 500 }
    );
  }
}

