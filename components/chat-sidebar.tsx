import * as React from "react"
import { MessageSquare, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface ChatSession {
  id: string
  title: string
  createdAt: number
  messages: any[] // Using any[] to avoid circular dep, but ideally Message[]
}

interface ChatSidebarProps {
  sessions: ChatSession[]
  currentSessionId: string | null
  onSelectSession: (id: string) => void
  onCreateSession: () => void
  onDeleteSession: (id: string, e: React.MouseEvent) => void
  className?: string
}

export function ChatSidebar({
  sessions,
  currentSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  className,
}: ChatSidebarProps) {
  return (
    <div className={cn("flex flex-col h-full border-r bg-sidebar border-sidebar-border shadow-inner", className)}>
      <div className="p-4 border-b border-sidebar-border bg-sidebar/50 backdrop-blur-sm">
        <Button 
          onClick={onCreateSession} 
          className="w-full justify-start gap-2 bg-white text-sidebar-primary border-2 border-sidebar-primary hover:bg-sidebar-primary hover:text-white transition-all shadow-sm rounded-xl font-bold" 
          variant="outline"
        >
          <Plus className="h-5 w-5" />
          새로운 이야기
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {sessions.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground p-8 bg-white/50 rounded-xl border-2 border-dashed border-sidebar-border mx-2">
            <p>아직 이야기가 없어요!</p>
            <p className="text-xs mt-1">새 이야기를 시작해보세요</p>
          </div>
        ) : (
          sessions
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((session) => (
              <div
                key={session.id}
                className={cn(
                  "group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all cursor-pointer border-2",
                  currentSessionId === session.id
                    ? "bg-white border-sidebar-primary text-sidebar-primary shadow-md scale-[1.02]"
                    : "bg-white/50 border-transparent text-muted-foreground hover:bg-white hover:border-sidebar-border hover:shadow-sm"
                )}
                onClick={() => onSelectSession(session.id)}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={cn(
                    "p-1.5 rounded-full shrink-0",
                    currentSessionId === session.id ? "bg-sidebar-primary/10" : "bg-transparent"
                  )}>
                    <MessageSquare className={cn(
                      "h-4 w-4",
                      currentSessionId === session.id ? "text-sidebar-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <span className="truncate">{session.title}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-500 rounded-full"
                  onClick={(e) => onDeleteSession(session.id, e)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
        )}
      </div>
    </div>
  )
}

