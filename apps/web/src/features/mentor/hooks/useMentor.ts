import { useCallback, useEffect, useRef } from "react";
import { MentorMode, MentorContext, MentorMessage, MentorResponse } from "./types";
import { useMentorStore, useMentorActions } from "../stores/mentorStore";
import { createMentorService } from "../MentorService";
import { gatherMentorContext, createContextSnapshot } from "../MentorContext";

export function useMentor() {
  const {
    messages,
    currentMode,
    isLoading,
    error,
    context,
    settings,
    lastResponse,
    conversationHistory,
    currentConversationIndex,
  } = useMentorStore();

  const {
    setMode,
    setContext,
    updateContext,
    addMessage,
    updateMessage,
    clearMessages,
    setLoading,
    setError,
    setSettings,
    setLastResponse,
    addConversation,
    rateMessage,
  } = useMentorActions();

  const serviceRef = useRef(createMentorService(settings));
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    serviceRef.current = createMentorService(settings);
  }, [settings]);

  const sendMessage = useCallback(
    async (mode: MentorMode, userQuery?: string, customContext?: Partial<MentorContext>) => {
      if (isLoading) return;

      const mergedContext = customContext
        ? context
          ? { ...context, ...customContext }
          : null
        : context;

      if (!mergedContext) {
        setError("No context available. Please open a file or start execution.");
        return;
      }

      setLoading(true);
      setError(null);

      const userMessage: MentorMessage = {
        id: `msg-${Date.now()}`,
        role: "user",
        mode,
        content: userQuery || `Analyze in ${mode.replace("-", " ")} mode`,
        timestamp: new Date(),
        context: createContextSnapshot(mergedContext),
      };

      addMessage(userMessage);

      try {
        const response = await serviceRef.current.getResponse(mode, mergedContext, userQuery, messages.slice(-10));

        const assistantMessage: MentorMessage = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          mode,
          content: response.content,
          timestamp: new Date(),
          context: createContextSnapshot(mergedContext),
          metadata: response.metadata,
        };

        addMessage(assistantMessage);
        setLastResponse(response);
        addConversation([...messages, userMessage, assistantMessage]);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to get response";
        setError(errorMessage);

        const errorMsg: MentorMessage = {
          id: `msg-${Date.now() + 1}`,
          role: "assistant",
          mode,
          content: `Error: ${errorMessage}`,
          timestamp: new Date(),
        };
        addMessage(errorMsg);
      } finally {
        setLoading(false);
      }
    },
    [isLoading, context, messages, setLoading, setError, addMessage, setLastResponse, addConversation]
  );

  const streamMessage = useCallback(
    async (mode: MentorMode, userQuery?: string, customContext?: Partial<MentorContext>) => {
      if (isLoading) return;

      const mergedContext = customContext
        ? context
          ? { ...context, ...customContext }
          : null
        : context;

      if (!mergedContext) {
        setError("No context available. Please open a file or start execution.");
        return;
      }

      setLoading(true);
      setError(null);

      const userMessage: MentorMessage = {
        id: `msg-${Date.now()}`,
        role: "user",
        mode,
        content: userQuery || `Analyze in ${mode.replace("-", " ")} mode`,
        timestamp: new Date(),
        context: createContextSnapshot(mergedContext),
      };

      addMessage(userMessage);

      let fullContent = "";
      const assistantMessageId = `msg-${Date.now() + 1}`;

      const assistantMessage: MentorMessage = {
        id: assistantMessageId,
        role: "assistant",
        mode,
        content: "",
        timestamp: new Date(),
        context: createContextSnapshot(mergedContext),
      };

      addMessage(assistantMessage);

      try {
        for await (const chunk of serviceRef.current.streamResponse(mode, mergedContext, userQuery, messages.slice(-10))) {
          fullContent += chunk;
          updateMessage(assistantMessageId, { content: fullContent });
        }

        const response = await serviceRef.current.getResponse(mode, mergedContext, userQuery, messages.slice(-10));
        updateMessage(assistantMessageId, { content: response.content, metadata: response.metadata });
        setLastResponse(response);
        addConversation([...messages, userMessage, { ...assistantMessage, content: response.content, metadata: response.metadata }]);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to get response";
        setError(errorMessage);
        updateMessage(assistantMessageId, { content: `Error: ${errorMessage}` });
      } finally {
        setLoading(false);
      }
    },
    [isLoading, context, messages, setLoading, setError, addMessage, updateMessage, setLastResponse, addConversation]
  );

  const regenerateLastResponse = useCallback(async () => {
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUserMessage) return;

    const lastAssistantIndex = messages.findLastIndex((m) => m.role === "assistant");
    if (lastAssistantIndex !== -1) {
      updateMessage(messages[lastAssistantIndex].id, { content: "" });
    }

    await streamMessage(lastUserMessage.mode, lastUserMessage.content, lastUserMessage.context as Partial<MentorContext> | undefined);
  }, [messages, updateMessage, streamMessage]);

  const copyResponse = useCallback(() => {
    const lastAssistantMessage = [...messages].reverse().find((m) => m.role === "assistant");
    if (lastAssistantMessage) {
      navigator.clipboard.writeText(lastAssistantMessage.content);
    }
  }, [messages]);

  const clearConversation = useCallback(() => {
    clearMessages();
    setLastResponse(null);
  }, [clearMessages, setLastResponse]);

  const updateContextFromEditor = useCallback(
    (partial: Partial<MentorContext>) => {
      updateContext(partial);
    },
    [updateContext]
  );

  const setLearningLevel = useCallback(
    (level: "beginner" | "intermediate" | "advanced") => {
      setSettings({ learningLevel: level });
    },
    [setSettings]
  );

  const setLanguage = useCallback(
    (language: "en" | "hi") => {
      setSettings({ language });
    },
    [setSettings]
  );

  const setProvider = useCallback(
    (provider: "openai" | "anthropic" | "ollama" | "custom" | "offline", model?: string, apiKey?: string, baseUrl?: string) => {
      setSettings({ provider, model: model || settings.model, apiKey, baseUrl });
    },
    [setSettings, settings.model]
  );

  return {
    messages,
    currentMode,
    isLoading,
    error,
    context,
    settings,
    lastResponse,
    conversationHistory,
    currentConversationIndex,
    setMode,
    sendMessage,
    streamMessage,
    regenerateLastResponse,
    copyResponse,
    clearConversation,
    updateContext: updateContextFromEditor,
    setLearningLevel,
    setLanguage,
    setProvider,
    rateMessage,
  };
}

export function useMentorContextGatherer() {
  const { updateContext } = useMentorStore();

  const gatherAndUpdate = useCallback(
    (options: Parameters<typeof gatherMentorContext>[0]) => {
      const context = gatherMentorContext(options);
      updateContext(context);
      return context;
    },
    [updateContext]
  );

  return { gatherAndUpdate };
}

