import { useState, useCallback } from "react";
import { clsx } from "clsx";
import { Send, ChevronLeft, Settings, Sparkles, MessageSquare, Copy, RotateCw, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react";
import { MentorMode, MentorMessage } from "./types";
import { MENTOR_MODES } from "./Prompts";
import { useMentor } from "./hooks/useMentor";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { CodeBlock } from "./CodeBlock";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { ScrollArea } from "@components/ui/ScrollArea";

interface MentorChatProps {
  className?: string;
  onSendMessage?: (message: string, mode?: MentorMode) => void;
}

export function MentorChat({ className, onSendMessage }: MentorChatProps) {
  const {
    messages,
    currentMode,
    isLoading,
    error,
    settings,
    lastResponse,
    sendMessage,
    streamMessage,
    regenerateLastResponse,
    copyResponse,
    clearConversation,
    setMode,
    setLearningLevel,
    setLanguage,
    rateMessage,
  } = useMentor();

  const [chatInput, setChatInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  const handleSendChat = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (chatInput.trim() && !isLoading) {
        streamMessage(currentMode, chatInput.trim());
        setChatInput("");
        onSendMessage?.(chatInput.trim(), currentMode);
      }
    },
    [chatInput, isLoading, currentMode, streamMessage, onSendMessage]
  );

  const handleAction = useCallback(
    (action: { type: string; label: string; payload?: Record<string, unknown> }) => {
      switch (action.type) {
        case "apply-fix":
          if (action.payload?.code) {
            console.log("Apply fix:", action.payload.code);
          }
          break;
        case "copy":
          copyResponse();
          break;
        case "regenerate":
          regenerateLastResponse();
          break;
      }
    },
    [copyResponse, regenerateLastResponse]
  );

  const handleRate = useCallback(
    (messageId: string, rating: "helpful" | "not-helpful") => {
      rateMessage(messageId, rating);
    },
    [rateMessage]
  );

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className={clsx("flex h-full flex-col bg-bg-primary", className)}>
      <div className="flex h-12 items-center justify-between px-3 border-b border-editor-border bg-bg-secondary">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-primary" />
          <h3 className="font-semibold text-text-primary">AI Mentor Chat</h3>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)} title="Settings">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {showSettings && (
        <div className="p-3 border-b border-editor-border bg-bg-secondary space-y-3 animate-in slide-down fade-in">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Learning Level</label>
              <select
                value={settings.learningLevel}
                onChange={(e) => setLearningLevel(e.target.value as any)}
                className="w-full px-3 py-1.5 text-sm bg-bg-primary border border-editor-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                {MENTOR_MODES.length > 0 && MENTOR_MODES[0].value === "explain-line" && null}
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Language</label>
              <select
                value={settings.language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full px-3 py-1.5 text-sm bg-bg-primary border border-editor-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSettings(false)} className="flex-1">
              Done
            </Button>
            <Button variant="ghost" size="sm" onClick={clearConversation} className="flex-1">
              <RotateCw className="w-4 h-4 mr-1" />
              Clear Chat
            </Button>
          </div>
        </div>
      )}

      <div className="p-2 border-b border-editor-border">
        <ScrollArea className="h-20" type="always">
          <div className="flex gap-1 p-1">
            {MENTOR_MODES.map((mode) => (
              <Button
                key={mode.value}
                variant={currentMode === mode.value ? "primary" : "outline"}
                size="sm"
                onClick={() => setMode(mode.value)}
                className="flex flex-col items-center gap-1 px-2 py-1.5 min-w-[70px] h-auto"
                title={mode.description}
              >
                <span className="text-[10px] font-medium truncate">{mode.label}</span>
              </Button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-text-tertiary">
            <div className="text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-sm">Start a conversation with the AI Mentor</p>
              <p className="text-xs mt-1">Ask questions, request explanations, or get help with your code</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={clsx("animate-in slide-up fade-in", message.role === "user" && "ml-8")}
            >
              <div className={clsx("flex gap-2 mb-1", message.role === "user" && "justify-end")}>
                <div
                  className={clsx(
                    "max-w-[85%] px-3 py-2 rounded-xl text-sm",
                    message.role === "user"
                      ? "bg-brand-primary text-brand-primary-foreground rounded-tr-none"
                      : "bg-bg-secondary border border-editor-border rounded-tl-none"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-text-secondary">
                        {MENTOR_MODES.find((m) => m.value === message.mode)?.label || message.mode}
                      </span>
                      <div className="flex items-center gap-1">
                        {message.metadata?.fallback && (
                          <span className="text-[10px] text-warning">? Offline</span>
                        )}
                        {message.metadata?.latencyMs && (
                          <span className="text-[10px] text-text-tertiary">{message.metadata.latencyMs}ms</span>
                        )}
                      </div>
                    </div>
                  )}
                  <MarkdownRenderer content={message.content} />
                  {message.role === "assistant" && lastResponse && (
                    <div className="mt-2 space-y-2">
                      {lastResponse.codeBlocks?.map((block, i) => (
                        <CodeBlock
                          key={i}
                          language={block.language}
                          code={block.code}
                          filename={block.filename}
                          description={block.description}
                        />
                      ))}
                      <div className="flex items-center gap-2 pt-2 border-t border-editor-border">
                        <Button variant="ghost" size="sm" onClick={copyResponse}>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </Button>
                        <Button variant="ghost" size="sm" onClick={regenerateLastResponse} disabled={isLoading}>
                          <RotateCw className="w-3 h-3 mr-1" />
                          Regenerate
                        </Button>
                        <span className="flex-1" />
                        <Button variant="ghost" size="sm" onClick={() => handleRate(message.id, "helpful")} className={message.rating === "helpful" ? "text-success" : ""}>
                          <ThumbsUp className="w-3 h-3 mr-1" />
                          Helpful
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleRate(message.id, "not-helpful")} className={message.rating === "not-helpful" ? "text-error" : ""}>
                          <ThumbsDown className="w-3 h-3 mr-1" />
                          Not Helpful
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-text-tertiary mt-1">{formatTime(message.timestamp)}</span>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-brand-primary" />
          </div>
        )}

        {error && (
          <div className="p-3 bg-error-bg border border-error-border rounded text-error-text text-sm">
            Error: {error}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-editor-border bg-bg-secondary">
        <form onSubmit={handleSendChat} className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question or request analysis..."
              rows={1}
              className="w-full min-h-[44px] max-h-32 px-4 py-2 pr-10 text-sm bg-bg-primary border border-editor-border rounded-xl text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendChat(e);
                }
              }}
            />
          </div>
          <Button type="submit" disabled={isLoading || !chatInput.trim()} size="sm" className="h-10">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

