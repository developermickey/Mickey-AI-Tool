"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PanelLeft, Plus, Settings, User, Sparkles, FileText, ChevronRight, Bot } from "lucide-react"
import { MarkdownRenderer } from "@/components/markdown-renderer"

interface Message {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content:
        "Hello! I'm your Mickey AI assistant. I can help you with questions, coding, writing, analysis, and much more. How can I assist you today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true)
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const newMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, newMessage])
    setInputValue("")
    setIsLoading(true)

    try {
      const apiMessages = [...messages, newMessage].map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.content,
      }))

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: apiMessages }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const result = await response.json()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: result.content,
        sender: "ai",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Error getting AI response:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I couldn't process your request right now. Please try again.",
        sender: "ai",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const quickActions = ["Explain a concept", "Help with coding", "Write something", "Analyze data"]

  return (
    <div className="flex h-screen bg-gray-50">
      <div
        className={`${isLeftPanelOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden bg-white border-r border-gray-200`}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-violet-500 rounded-lg flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg">Mickey AI</span>
          </div>
          <Button className="w-full bg-cyan-600 hover:bg-cyan-700" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Recent Chats</div>
            {["Code review help", "Writing assistance", "Data analysis", "Creative brainstorming"].map(
              (chat, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 cursor-pointer group"
                >
                  <Bot className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-700 truncate">{chat}</span>
                </div>
              ),
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
            <User className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-700">Profile</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
            <Settings className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-700">Settings</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}>
              <PanelLeft className="w-4 h-4" />
            </Button>
            <h1 className="font-heading font-semibold text-lg">Mickey AI Chat</h1>
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
                Thinking...
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}>
            <ChevronRight className={`w-4 h-4 transition-transform ${isRightPanelOpen ? "rotate-180" : ""}`} />
            AI Tools
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.sender === "ai" && (
                  <Avatar className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-violet-500">
                    <AvatarFallback className="text-white text-xs">
                      <Bot className="w-3 h-3" />
                    </AvatarFallback>
                  </Avatar>
                )}

                <div className={`max-w-2xl ${message.sender === "user" ? "order-first" : ""}`}>
                  <Card
                    className={`p-4 ${
                      message.sender === "user"
                        ? "bg-white shadow-md ml-auto"
                        : "bg-gray-50 border-l-4 border-l-cyan-500"
                    }`}
                  >
                    {message.sender === "ai" ? (
                      <MarkdownRenderer content={message.content} />
                    ) : (
                      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    )}
                  </Card>
                  <div
                    className={`text-xs text-gray-500 mt-1 ${message.sender === "user" ? "text-right" : "text-left"}`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>

                {message.sender === "user" && (
                  <Avatar className="w-8 h-8 bg-gray-200">
                    <AvatarFallback className="text-gray-600 text-xs">U</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2 mb-3 flex-wrap">
              {quickActions.map((action) => (
                <Button
                  key={action}
                  variant="outline"
                  size="sm"
                  className="text-xs bg-gray-50 hover:bg-gray-100 border-gray-200"
                  onClick={() => setInputValue(action)}
                  disabled={isLoading}
                >
                  {action}
                </Button>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything — coding help, writing, analysis, creative ideas, or any question..."
                className="flex-1 bg-gray-50 border-gray-200 focus:border-cyan-500 focus:ring-cyan-500"
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                className="bg-cyan-600 hover:bg-cyan-700 hover:shadow-lg hover:shadow-violet-500/25 transition-all duration-200"
                disabled={!inputValue.trim() || isLoading}
              >
                <Bot className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`${isRightPanelOpen ? "w-80" : "w-0"} transition-all duration-300 overflow-hidden bg-white border-l border-gray-200`}
      >
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-heading font-semibold text-lg mb-2">AI Tools</h3>
          <p className="text-sm text-gray-600">Tips and capabilities</p>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Bot className="w-4 h-4 text-cyan-600" />
                <span className="font-medium text-sm">AI Capabilities</span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Answer questions and explain concepts</p>
                <p>• Help with coding and debugging</p>
                <p>• Write and edit content</p>
                <p>• Analyze data and solve problems</p>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-violet-600" />
                <span className="font-medium text-sm">Popular Tasks</span>
              </div>
              <div className="space-y-2">
                {["Code review", "Writing help", "Math problems", "Creative ideas"].map((task) => (
                  <div
                    key={task}
                    className="text-sm text-gray-600 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    onClick={() => setInputValue(`Help me with ${task.toLowerCase()}`)}
                  >
                    {task}
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-cyan-600" />
                <span className="font-medium text-sm">Powered by Gemini</span>
              </div>
              <div className="text-sm text-gray-600">
                <p>
                  This AI assistant uses Google's Gemini 1.5 Flash model to provide intelligent, helpful responses to
                  your questions and tasks.
                </p>
              </div>
            </Card>
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
