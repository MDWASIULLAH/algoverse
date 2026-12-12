import { useState, useCallback, useMemo } from "react";
import { clsx } from "clsx";
import {
  Send,
  Copy,
  Check,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronUp,
  Settings,
  Sparkles,
  MessageSquare,
  BookOpen,
  Code,
  Box,
  AlertCircle,
  Wrench,
  Lightbulb,
  BarChart,
  GitBranch,
  Bug,
  HelpCircle,
  AlertTriangle,
  ClipboardCheck,
  GraduationCap,
  Briefcase,
  Languages,
  GitCompare,
  RotateCcw,
  X,
  Loader2,
  Globe,
  Brain,
} from "lucide-react";
import { MentorMode, LearningLevel, LanguageCode, MentorMessage, MentorResponse, MentorAction } from "./types";
import { MENTOR_MODES, LEARNING_LEVELS, SUPPORTED_LANGUAGES } from "./Prompts";
import { useMentor } from "./hooks/useMentor";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { CodeBlock } from "./CodeBlock";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { Select } from "@components/ui/Select";
import { ScrollArea } from "@components/ui/ScrollArea";
import { Input } from "@components/ui/Input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@components/ui/Tabs";

interface MentorPanelProps {
  className?: string;
  initialMode?: MentorMode;
  onModeChange?: (mode: MentorMode) => void;
  onAction?: (action: MentorAction) => void;
}

const MODE_ICONS: Record<MentorMode, any> = {
  "explain-line": Code,
  "explain-code": BookOpen,
  "explain-3d-state": Box,
  "explain-error": AlertCircle,
  "suggest-fix": Wrench,
  "progressive-hints": Lightbulb,
  "complexity-analysis": BarChart,
  "alternative-approaches": GitBranch,
  "counterexample": Bug,
  "practice-questions": HelpCircle,
  "edge-cases": AlertTriangle,
  "code-review": ClipboardCheck,
  "teach-concept": GraduationCap,
  "interview-questions": Briefcase,
  "translate": Languages,
  "compare-algorithms": GitCompare,
  "revision-topics": RotateCcw,
};

export function MentorPanel({ className, initialMode, onModeChange, onAction }: MentorPanelProps) {
  const {
    messages,
    currentMode,
    isLoading,
    error,
    context,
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
    updateContext,
  } = useMentor();

  const [showSettings, setShowSettings] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [expandedMessages, setExpandedMessages] = useState<Record<string, boolean>>({});

  const modeConfig = useMemo(() => MENTOR_MODES.find((m) => m.value === currentMode), [currentMode]);

  const handleModeChange = useCallback(
    (mode: MentorMode) => {
      setMode(mode);
      onModeChange?.(mode);
    },
    [setMode, onModeChange]
  );

  const handleSendChat = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (chatInput.trim() && !isLoading) {
        streamMessage(currentMode, chatInput.trim());
        setChatInput("");
      }
    },
    [chatInput, isLoading, currentMode, streamMessage]
  );

  const handleAction = useCallback(
    (action: MentorAction) => {
      switch (action.type) {
        case "apply-fix":
          if (action.payload?.code) {
            onAction?.({ type: "apply-fix", label: "Apply Fix", payload: action.payload });
          }
          break;
        case "copy":
          copyResponse();
          break;
        case "regenerate":
          regenerateLastResponse();
          break;
        case "rate":
          break;
        default:
          onAction?.(action);
      }
    },
    [copyResponse, regenerateLastResponse, onAction]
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

  if (showChat) {
    return (
      <div className={clsx("flex h-full flex-col bg-bg-primary", className)}>
        <div className="flex h-12 items-center justify-between px-3 border-b border-editor-border bg-bg-secondary">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowChat(false)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h3 className="font-semibold text-text-primary">AI Mentor Chat</h3>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={clsx(
                "flex gap-3",
                message.role === "user" ? "flex-row-reverse" : ""
              )}
            >
              <div
                className={clsx(
                  "flex-1 max-w-[85%]",
                  message.role === "user" ? "text-right" : ""
                )}
              >
                <div
                  className={clsx(
                    "inline-block px-4 py-2 rounded-2xl text-sm",
                    message.role === "user"
                      ? "bg-brand-primary text-brand-primary-foreground rounded-br-none"
                      : "bg-bg-secondary border border-editor-border rounded-bl-none"
                  )}
                >
                  <MarkdownRenderer content={message.content} />
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-text-tertiary">
                  <span>{formatTime(message.timestamp)}</span>
                  {message.mode && (
                    <span className="px-1.5 py-0.5 bg-bg-tertiary rounded text-[10px]">
                      {MENTOR_MODES.find((m) => m.value === message.mode)?.label || message.mode}
                    </span>
                  )}
                  {message.role === "assistant" && message.metadata && (
                    <span className="flex items-center gap-1">
                      {message.metadata.fallback && <Brain className="w-3 h-3" />}
                      {message.metadata.latencyMs && (
                        <span>{message.metadata.latencyMs}ms</span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="flex-1 max-w-[85%]">
                <div className="inline-block px-4 py-2 rounded-2xl text-sm bg-bg-secondary border border-editor-border rounded-bl-none animate-pulse">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
                    <span className="text-text-secondary">Thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSendChat} className="p-3 border-t border-editor-border bg-bg-secondary">
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a follow-up question..."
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
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={clsx("flex h-full flex-col bg-bg-primary", className)}>
      <div className="flex h-12 items-center justify-between px-3 border-b border-editor-border bg-bg-secondary">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-primary" />
          <h3 className="font-semibold text-text-primary">AI Mentor</h3>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setShowChat(true)} title="Open Chat">
            <MessageSquare className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)} title="Settings">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {showSettings && (
        <div className="p-3 border-b border-editor-border bg-bg-secondary space-y-4 animate-in slide-down fade-in">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">Learning Level</label>
            <Select
              value={settings.learningLevel}
              onValueChange={setLearningLevel}
              options={LEARNING_LEVELS.map((l) => ({ value: l.value, label: l.label }))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">Response Language</label>
            <Select
              value={settings.language}
              onValueChange={setLanguage}
              options={SUPPORTED_LANGUAGES.map((l) => ({ value: l.value, label: l.label }))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">AI Provider</label>
            <Select
              value={settings.provider}
              onValueChange={(v) => setProvider(v as any)}
              options={[
                { value: "offline", label: "Offline (Built-in)" },
                { value: "openai", label: "OpenAI" },
                { value: "anthropic", label: "Anthropic" },
                { value: "ollama", label: "Ollama (Local)" },
                { value: "custom", label: "Custom Endpoint" },
              ]}
              className="w-full"
            />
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
        <ScrollArea className="h-24" type="always">
          <div className="flex gap-1 p-1">
            {MENTOR_MODES.map((mode) => {
              const Icon = MODE_ICONS[mode.value] || Code;
              return (
                <Button
                  key={mode.value}
                  variant={currentMode === mode.value ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handleModeChange(mode.value)}
                  className="flex flex-col items-center gap-1 px-2 py-1.5 min-w-[70px] h-auto"
                  title={mode.description}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-medium truncate">{mode.label}</span>
                </Button>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {context && (
          <Card className="border-border-primary bg-bg-secondary">
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-text-secondary">Context</span>
                <span className="text-xs text-text-tertiary">
                  {context.language} · Line {context.highlightedLine || "—"} · {context.executionStatus}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-text-tertiary">Variables:</span>
                  <span className="ml-1 text-text-primary">{context.variables.size}</span>
                </div>
                <div>
                  <span className="text-text-tertiary">Diagnostics:</span>
                  <span className="ml-1 text-text-primary">{context.diagnostics.length}</span>
                </div>
                <div>
                  <span className="text-text-tertiary">Tests:</span>
                  <span className="ml-1 text-text-primary">
                    {context.testResults.filter((r) => r.status === "passed").length}/{context.testResults.length}
                  </span>
                </div>
                <div>
                  <span className="text-text-tertiary">Call Depth:</span>
                  <span className="ml-1 text-text-primary">{context.callStack.length}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {messages.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-text-tertiary">
            <div className="text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-sm">Select a mode and click Run or ask a question</p>
              <p className="text-xs mt-1">The mentor will analyze your code and execution state</p>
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
                          <Brain className="w-3 h-3 text-warning" title="Offline mode" />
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
                          onApply={() =>
                            onAction?.({
                              type: "apply-fix",
                              label: "Apply Fix",
                              payload: { code: block.code, language: block.language },
                            })
                          }
                        />
                      ))}
                      {lastResponse.actions?.map((action, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          onClick={() => handleAction(action)}
                          className="w-full justify-start"
                        >
                          {action.label}
                        </Button>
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

