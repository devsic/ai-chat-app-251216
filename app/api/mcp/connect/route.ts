import { NextRequest, NextResponse } from 'next/server';
import { getMCPClientManager } from '@/lib/mcp/client-manager';
import { MCPServerConfig } from '@/lib/mcp/types';

export async function POST(req: NextRequest) {
  try {
    const config: MCPServerConfig = await req.json();
    
    // Validate config
    if (!config.id || !config.name || !config.transport) {
      return NextResponse.json(
        { error: 'Missing required fields: id, name, transport' },
        { status: 400 }
      );
    }

    if (config.transport === 'stdio' && !config.command) {
      return NextResponse.json(
        { error: 'STDIO transport requires command' },
        { status: 400 }
      );
    }

    if (config.transport === 'streamableHttp' && !config.url) {
      return NextResponse.json(
        { error: 'Streamable HTTP transport requires URL' },
        { status: 400 }
      );
    }

    const manager = getMCPClientManager();
    await manager.connect(config);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('MCP connect error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to connect to MCP server' },
      { status: 500 }
    );
  }
}

