"use client"

import { useEffect, useRef, useState } from "react"
import { Send, Trash2, Bot, User, StopCircle, Menu, Shell, Eye, EyeOff, LayoutTemplate, Settings } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { ChatSidebar, ChatSession } from "@/components/chat-sidebar"
import { BonobonoCharacter } from "@/components/bonobono-character"
import { CyworldLayout, IlchonpyeongEntry } from "@/components/cyworld-layout"
import { FunctionCallDisplay } from "@/components/function-call-display"
import { useMCP } from "@/lib/mcp/mcp-context"
import { FunctionCall, FunctionResponse } from "@/lib/mcp/function-types"
import { cn } from "@/lib/utils"

interface Message {
  role: "user" | "model"
  content: string
  timestamp?: string
  functionCalls?: FunctionCall[]
  functionResponses?: FunctionResponse[]
}

export default function ChatPage() {
  const { servers } = useMCP()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showCharacter, setShowCharacter] = useState(true)
  const [theme, setTheme] = useState<"bonobono" | "cyworld">("bonobono")
  const [enabledServerIds, setEnabledServerIds] = useState<Set<string>>(new Set())
  const [showMCPToolsDropdown, setShowMCPToolsDropdown] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLInputElement>(null) // Ref for input element

  // Derived state for current messages
  const currentSession = sessions.find(s => s.id === currentSessionId)
  const messages = currentSession?.messages || []

  // Load sessions from local storage on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem("chat-sessions")
    const savedOldMessages = localStorage.getItem("chat-messages")

    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions)
        setSessions(parsed)
        if (parsed.length > 0) {
          const mostRecent = parsed.sort((a: ChatSession, b: ChatSession) => b.createdAt - a.createdAt)[0]
          setCurrentSessionId(mostRecent.id)
        } else {
          createNewSession()
        }
      } catch (e) {
        console.error("Failed to parse chat sessions", e)
        createNewSession()
      }
    } else if (savedOldMessages) {
      try {
        const oldMessages = JSON.parse(savedOldMessages)
        if (oldMessages.length > 0) {
          const newSession: ChatSession = {
            id: Date.now().toString(),
            title: oldMessages[0].content.slice(0, 30) || "이전 대화",
            createdAt: Date.now(),
            messages: oldMessages
          }
          setSessions([newSession])
          setCurrentSessionId(newSession.id)
          localStorage.setItem("chat-sessions", JSON.stringify([newSession]))
          localStorage.removeItem("chat-messages")
        } else {
          createNewSession()
        }
      } catch (e) {
        console.error("Failed to migrate old messages", e)
        createNewSession()
      }
    } else {
      createNewSession()
    }
  }, [])

  // Save sessions to local storage whenever they change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("chat-sessions", JSON.stringify(sessions))
    }
  }, [sessions])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading, currentSessionId])

  // Close MCP tools dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-mcp-tools]')) {
        setShowMCPToolsDropdown(false);
      }
    };
    if (showMCPToolsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMCPToolsDropdown])

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: theme === "cyworld" ? "새 일촌평" : "새로운 이야기",
      createdAt: Date.now(),
      messages: []
    }
    setSessions(prev => [newSession, ...prev])
    setCurrentSessionId(newSession.id)
    setIsSidebarOpen(false)
  }

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm(theme === "cyworld" ? "일촌평을 삭제하시겠습니까?" : "이 이야기를 정말 지우시겠어요?")) return

    const newSessions = sessions.filter(s => s.id !== id)
    setSessions(newSessions)
    localStorage.setItem("chat-sessions", JSON.stringify(newSessions))

    if (currentSessionId === id) {
      if (newSessions.length > 0) {
        setCurrentSessionId(newSessions[0].id)
      } else {
        createNewSession()
      }
    }
  }

  const handleClearCurrentChat = () => {
    if (!currentSessionId) return
    if (confirm(theme === "cyworld" ? "모든 일촌평을 삭제하시겠습니까?" : "대화 내용을 모두 지울까요?")) {
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages: [] } : s
      ))
    }
  }

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsLoading(false)
    }
  }

  const updateCurrentSessionMessages = (newMessages: Message[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        let title = s.title
        if (s.messages.length === 0 && newMessages.length > 0) {
          title = newMessages[0].content.slice(0, 30)
          if (newMessages[0].content.length > 30) title += "..."
        }
        return { ...s, messages: newMessages, title }
      }
      return s
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Use ref to get the most up-to-date value for robustness with automation tools
    // But fall back to state if ref is empty (manual typing)
    const inputValue = inputRef.current?.value || input;
    
    if (!inputValue.trim() || isLoading || !currentSessionId) return

    const now = new Date().toLocaleString()
    const userMessage: Message = { role: "user", content: inputValue, timestamp: now }
    const newMessages = [...messages, userMessage]
    
    updateCurrentSessionMessages(newMessages)
    setInput("")
    if (inputRef.current) inputRef.current.value = "";
    
    setIsLoading(true)

    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          messages: newMessages,
          enabledServerIds: Array.from(enabledServerIds),
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("API Error Response:", errorData);
        throw new Error(errorData.error || "API Request failed");
      }

      if (!response.body) {
        throw new Error("No response body")
      }

      const messagesWithPlaceholder = [...newMessages, { 
        role: "model" as const, 
        content: "", 
        timestamp: new Date().toLocaleString(),
        functionCalls: [],
        functionResponses: [],
      }]
      updateCurrentSessionMessages(messagesWithPlaceholder)
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ""
      const functionCalls: FunctionCall[] = []
      const functionResponses: FunctionResponse[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const text = decoder.decode(value, { stream: true })
        const lines = text.split('\n').filter(line => line.trim())
        
        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.type === "text") {
              assistantContent += data.content
            } else if (data.type === "function_call") {
              functionCalls.push(data.functionCall)
            } else if (data.type === "function_response") {
              functionResponses.push(data.functionResponse)
            }
          } catch (e) {
            // If not JSON, treat as plain text (backward compatibility)
            assistantContent += line
          }
        }

        setSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            const updatedMessages = [...messagesWithPlaceholder]
            updatedMessages[updatedMessages.length - 1] = {
              role: "model",
              content: assistantContent,
              timestamp: messagesWithPlaceholder[messagesWithPlaceholder.length - 1].timestamp,
              functionCalls: [...functionCalls],
              functionResponses: [...functionResponses],
            }
            return { ...s, messages: updatedMessages }
          }
          return s
        }))
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted');
        return;
      }
      console.error("Chat error:", error)
      const errorMessage = error.message || "오류가 발생했습니다. 잠시 후 다시 시도해주세요."
      alert(errorMessage)
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  // --- Theme Rendering ---

  // MCP Tools Toggle Component (reusable)
  const MCPToolsToggle = () => {
    if (servers.filter(s => s.status.connected).length === 0) return null;
    
    return (
      <div className="relative" data-mcp-tools>
        <button
          type="button"
          title="MCP 도구 활성화/비활성화"
          onClick={(e) => {
            e.stopPropagation();
            setShowMCPToolsDropdown(!showMCPToolsDropdown);
          }}
          className={cn(
            "text-[#234c88] hover:underline flex items-center gap-1 text-xs",
            enabledServerIds.size > 0 && "font-bold"
          )}
        >
          <Settings className="h-3 w-3" />
          MCP 도구 {enabledServerIds.size > 0 && `(${enabledServerIds.size})`}
        </button>
        {showMCPToolsDropdown && (
          <div 
            className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#ddd] rounded shadow-lg p-2 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs font-medium mb-2 text-[#234c88]">MCP 도구 활성화</div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {servers
                .filter(s => s.status.connected)
                .map(server => (
                  <label
                    key={server.id}
                    className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={enabledServerIds.has(server.id)}
                      onChange={(e) => {
                        const newSet = new Set(enabledServerIds);
                        if (e.target.checked) {
                          newSet.add(server.id);
                        } else {
                          newSet.delete(server.id);
                        }
                        setEnabledServerIds(newSet);
                      }}
                      className="rounded"
                    />
                    <span>{server.name}</span>
                  </label>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (theme === "cyworld") {
  return (
      <CyworldLayout
        onThemeToggle={() => setTheme("bonobono")}
        sidebar={null} // Cyworld layout handles profile internally
        header={null} // Cyworld layout handles title internally
        mcpToolsToggle={<MCPToolsToggle />}
        footer={
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="일촌평을 남겨주세요!"
              disabled={isLoading}
              className="flex-1 bg-white border-[#ccc] rounded-none text-xs h-6"
            />
            <Button 
              type="submit" 
              disabled={(!input && !inputRef.current?.value) || isLoading} // Allow submit if ref has value
              className="bg-[#white] text-[#333] border border-[#ccc] hover:bg-[#f0f0f0] rounded-none h-6 text-xs px-3"
            >
              {isLoading ? "등록중" : "확인"}
            </Button>
          </form>
        }
      >
        {messages.length === 0 ? (
           <div className="text-center text-[#999] text-xs py-8">
             아직 일촌평이 없습니다. 일촌평을 남겨주세요!
           </div>
        ) : (
          messages.map((msg, index) => (
            <IlchonpyeongEntry
              key={index}
              message={msg.content}
              date={msg.timestamp || new Date().toLocaleString()}
              isUser={msg.role === "user"}
              functionCalls={msg.functionCalls}
              functionResponses={msg.functionResponses}
            />
          ))
        )}
        {isLoading && messages[messages.length - 1]?.role === "user" && (
           <IlchonpyeongEntry
             message="일촌평 작성중..."
             date={new Date().toLocaleString()}
             isUser={false}
           />
        )}
        <div ref={messagesEndRef} />
      </CyworldLayout>
    )
  }

  // --- Bonobono Theme (Original) ---

  return (
    <main className="flex min-h-screen p-4 md:p-8 overflow-hidden justify-center items-center relative">
      <BonobonoCharacter visible={showCharacter} />
      
      <Card className="w-full max-w-6xl h-[85vh] flex flex-row shadow-[8px_8px_0_0_rgba(0,0,0,0.1)] border-4 border-white overflow-hidden mx-auto rounded-[2rem] bg-white/80 backdrop-blur-sm z-10">
        
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <div className={cn(
          "absolute inset-y-0 left-0 z-30 w-72 transform transition-transform duration-300 cubic-bezier(0.34, 1.56, 0.64, 1) md:relative md:translate-x-0 h-full",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <ChatSidebar 
            sessions={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={(id) => {
              setCurrentSessionId(id)
              setIsSidebarOpen(false)
            }}
            onCreateSession={createNewSession}
            onDeleteSession={handleDeleteSession}
            className="h-full border-r-2 border-dashed border-white/50"
          />
        </div>

        <div className="flex-1 flex flex-col min-w-0 bg-transparent">
          <CardHeader className="flex flex-row items-center justify-between border-b-2 border-dashed border-white/50 px-6 py-4 bg-white/60 backdrop-blur-md z-10">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden -ml-2 text-primary hover:bg-white"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              <div className="bg-primary/20 p-2.5 rounded-full ring-4 ring-white shadow-sm">
                <Shell className="h-6 w-6 text-primary animate-pulse" />
              </div>
              <div>
                <CardTitle className="text-2xl text-primary font-bold tracking-tight">
                  {currentSession?.title || "보노보노 채팅"}
                </CardTitle>
                <p className="text-sm text-primary/70 mt-0.5 font-medium">
                  Gemini 1.5 Flash
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {/* MCP Tools Toggle */}
              {servers.filter(s => s.status.connected).length > 0 && (
                <div className="relative" data-mcp-tools>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="MCP 도구 활성화/비활성화"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMCPToolsDropdown(!showMCPToolsDropdown);
                    }}
                    className={cn(
                      "text-primary/50 hover:text-primary hover:bg-primary/10 rounded-full h-10 w-10 transition-colors",
                      enabledServerIds.size > 0 && "text-primary bg-primary/20"
                    )}
                  >
                    <Settings className="h-5 w-5" />
                  </Button>
                  {showMCPToolsDropdown && (
                    <div 
                      className="absolute right-0 top-full mt-2 w-64 bg-white border rounded-lg shadow-lg p-2 z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                    <div className="text-xs font-medium mb-2">MCP 도구 활성화</div>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {servers
                        .filter(s => s.status.connected)
                        .map(server => (
                          <label
                            key={server.id}
                            className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={enabledServerIds.has(server.id)}
                              onChange={(e) => {
                                const newSet = new Set(enabledServerIds);
                                if (e.target.checked) {
                                  newSet.add(server.id);
                                } else {
                                  newSet.delete(server.id);
                                }
                                setEnabledServerIds(newSet);
                              }}
                              className="rounded"
                            />
                            <span className="text-xs">{server.name}</span>
                          </label>
                        ))}
                    </div>
                  </div>
                  )}
                </div>
              )}
              <Link href="/mcp-servers">
                <Button
                  variant="ghost"
                  size="icon"
                  title="MCP 서버 관리"
                  className="text-primary/50 hover:text-primary hover:bg-primary/10 rounded-full h-10 w-10 transition-colors"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </Link>
              <Button
                 variant="ghost"
                 size="icon"
                 onClick={() => setTheme("cyworld")}
                 title="싸이월드 테마로 전환"
                 className="text-primary/50 hover:text-primary hover:bg-primary/10 rounded-full h-10 w-10 transition-colors"
               >
                 <LayoutTemplate className="h-5 w-5" />
               </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCharacter(!showCharacter)}
                title={showCharacter ? "보노보노 숨기기" : "보노보노 보기"}
                className="text-primary/50 hover:text-primary hover:bg-primary/10 rounded-full h-10 w-10 transition-colors"
              >
                {showCharacter ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClearCurrentChat}
                title="대화 지우기"
                className="text-primary/50 hover:text-red-400 hover:bg-red-50 rounded-full h-10 w-10 transition-colors"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                <div className="bg-white p-8 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.05)] ring-8 ring-primary/10 animate-[bounce_3s_infinite]">
                  <Bot className="h-20 w-20 text-primary" />
                </div>
                <div className="space-y-3 bg-white/80 p-6 rounded-2xl shadow-sm border border-white">
                  <h3 className="font-bold text-2xl text-primary">안녕! 나는 AI야</h3>
                  <p className="text-lg text-primary/70">
                    궁금한 게 있으면 뭐든지 물어봐! <br/>
                    (때릴거야? 🦦)
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-4 items-end ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "model" && (
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border-2 border-primary text-primary shadow-sm overflow-hidden z-10">
                         <Shell className="h-6 w-6" />
                      </div>
                    </div>
                  )}
                  
                  <div
                    className={`relative px-6 py-4 max-w-[85%] shadow-sm ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-[2rem] rounded-br-sm shadow-primary/20"
                        : "bg-white text-gray-800 border-2 border-white rounded-[2rem] rounded-bl-sm shadow-md"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="whitespace-pre-wrap font-medium">{msg.content}</div>
                    ) : (
                      <>
                        <MarkdownRenderer content={msg.content} />
                        <FunctionCallDisplay 
                          functionCalls={msg.functionCalls}
                          functionResponses={msg.functionResponses}
                        />
                      </>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border-2 border-primary text-primary shadow-sm overflow-hidden z-10">
                        <User className="h-6 w-6" />
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
               <div className="flex gap-4 items-end justify-start">
                 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white border-2 border-primary text-primary shadow-sm z-10">
                   <Shell className="h-6 w-6 animate-spin duration-3000" />
                 </div>
                 <div className="bg-white px-6 py-5 rounded-[2rem] rounded-bl-sm shadow-md border-2 border-white flex items-center gap-2">
                   <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                   <div className="w-2.5 h-2.5 bg-secondary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                   <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce"></div>
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </CardContent>

          <CardFooter className="p-4 bg-white/60 backdrop-blur-md border-t-2 border-dashed border-white/50">
            <form onSubmit={handleSubmit} className="flex w-full gap-3 relative max-w-4xl mx-auto">
              <div className="relative flex-1 group">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="보노보노야, 궁금한 걸 물어봐..."
                  disabled={isLoading}
                  className="pr-4 py-7 text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] border-2 border-transparent bg-white focus-visible:ring-4 focus-visible:ring-primary/20 focus-visible:border-primary rounded-2xl transition-all"
                />
              </div>
              
              {isLoading ? (
                <Button 
                  type="button" 
                  onClick={handleStop}
                  variant="destructive"
                  size="icon"
                  className="h-14 w-14 shrink-0 rounded-2xl shadow-lg hover:scale-105 transition-transform"
                  title="멈춰!"
                >
                  <StopCircle className="h-6 w-6 animate-pulse" />
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  disabled={(!input && !inputRef.current?.value) || isLoading}
                  size="icon"
                  className="h-14 w-14 shrink-0 rounded-2xl shadow-lg bg-primary hover:bg-primary/90 text-white hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                >
                  <Send className="h-6 w-6" />
                </Button>
              )}
            </form>
          </CardFooter>
        </div>
      </Card>
      </main>
  )
}
