"use client";

import { FunctionCall, FunctionResponse } from "@/lib/mcp/function-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, CheckCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FunctionCallDisplayProps {
  functionCalls?: FunctionCall[];
  functionResponses?: FunctionResponse[];
}

export function FunctionCallDisplay({ functionCalls = [], functionResponses = [] }: FunctionCallDisplayProps) {
  if (functionCalls.length === 0 && functionResponses.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 mt-2">
      {functionCalls.map((funcCall, index) => {
        const response = functionResponses.find(r => r.name === funcCall.name);
        return (
          <Card key={index} className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                {response ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                )}
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Code className="h-3 w-3" />
                  {funcCall.name}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1">Arguments:</div>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                  {JSON.stringify(funcCall.args, null, 2)}
                </pre>
              </div>
              {response && (
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1">Response:</div>
                  <pre className="text-xs bg-green-50 dark:bg-green-950 p-2 rounded overflow-x-auto">
                    {JSON.stringify(response.response, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

