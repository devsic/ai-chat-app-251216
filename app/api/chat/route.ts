import { GoogleGenAI, FunctionCallingConfigMode, mcpToTool } from "@google/genai";
import { NextRequest } from "next/server";
import { getMCPClientManager } from "@/lib/mcp/client-manager";

export async function POST(req: NextRequest) {
  try {
    const { messages, enabledServerIds = [] } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response("GEMINI_API_KEY is not set", { status: 500 });
    }

    const genAI = new GoogleGenAI({ apiKey });
    const model = "gemini-2.5-flash";

    // Get MCP clients for enabled servers
    const manager = getMCPClientManager();
    const mcpClients = [];
    for (const serverId of enabledServerIds) {
      const client = manager.getClient(serverId);
      if (client) {
        mcpClients.push(client);
      }
    }

    // Convert MCP clients to tools
    // Each client is converted to a tool individually
    const tools = mcpClients.length > 0 
      ? mcpClients.map(client => mcpToTool(client))
      : undefined;

    // Transform messages to Gemini format
    const contents = messages.map((m: any) => {
      if (m.role === "user") {
        return { role: "user", parts: [{ text: m.content }] };
      } else {
        return { role: "model", parts: [{ text: m.content }] };
      }
    });

    // Use generateContentStream for streaming with MCP tools
    const result = await genAI.models.generateContentStream({
      model,
      contents,
      config: tools ? {
        tools,
        toolConfig: {
          functionCallingConfig: {
            mode: FunctionCallingConfigMode.AUTO,
          },
        },
      } : undefined,
    });

    // Create a readable stream from the async generator
    // Include function call information in the stream
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          const functionCalls: any[] = [];
          const functionResponses: any[] = [];
          
          for await (const chunk of result) {
            // Send text content
            if (chunk.text) {
              controller.enqueue(encoder.encode(JSON.stringify({
                type: "text",
                content: chunk.text,
              }) + "\n"));
            }
            
            // Collect function call information (may appear in chunks)
            const chunkFunctionCalls = chunk.functionCalls;
            if (chunkFunctionCalls && chunkFunctionCalls.length > 0) {
              for (const funcCall of chunkFunctionCalls) {
                // Avoid duplicates
                if (!functionCalls.find(fc => fc.name === funcCall.name && JSON.stringify(fc.args) === JSON.stringify(funcCall.args))) {
                  functionCalls.push({
                    name: funcCall.name,
                    args: funcCall.args || {},
                  });
                  controller.enqueue(encoder.encode(JSON.stringify({
                    type: "function_call",
                    functionCall: {
                      name: funcCall.name,
                      args: funcCall.args || {},
                    },
                  }) + "\n"));
                }
              }
            }
            
            // Note: Function responses are typically handled automatically by mcpToTool
            // But we can check for them in the response if available
            if (chunk.candidates && chunk.candidates.length > 0) {
              for (const candidate of chunk.candidates) {
                if (candidate.content && candidate.content.parts) {
                  for (const part of candidate.content.parts) {
                    if (part.functionResponse) {
                      const funcResponse = {
                        name: part.functionResponse.name || 'unknown',
                        response: part.functionResponse.response || {},
                      };
                      if (!functionResponses.find(fr => fr.name === funcResponse.name)) {
                        functionResponses.push(funcResponse);
                        controller.enqueue(encoder.encode(JSON.stringify({
                          type: "function_response",
                          functionResponse: funcResponse,
                        }) + "\n"));
                      }
                    }
                  }
                }
              }
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });

  } catch (error: any) {
    console.error("Error in chat API:", error);
    
    // Check if error is 429
    if (error.message?.includes("429") || error.message?.includes("quota") || error.status === 429) {
      return new Response(JSON.stringify({ 
        error: "API 사용량이 초과되었습니다. 잠시 후 다시 시도하거나 다른 API 키를 사용해주세요.",
        details: error.message 
      }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

