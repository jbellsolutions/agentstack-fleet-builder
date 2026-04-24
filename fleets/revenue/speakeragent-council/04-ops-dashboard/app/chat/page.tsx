"use client"

import { ChatInterface } from "@/components/chat/chat-interface"

export default function ChatPage() {
  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-foreground">AI Chat</h1>
        <p className="text-sm text-muted-foreground mt-1">Claude-powered assistant with full Speaker Agent AI context</p>
      </div>
      <ChatInterface />
    </div>
  )
}
