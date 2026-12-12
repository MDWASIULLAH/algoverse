import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import {
  MentorMode,
  LearningLevel,
  LanguageCode,
  AIProvider,
  MentorSettings,
  MentorMessage,
  MentorContext,
  MentorResponse,

} from "../types";
import { DEFAULT_MENTOR_SETTINGS } from "../Prompts";

interface MentorState {
  messages: MentorMessage[];
  currentMode: MentorMode;
  isLoading: boolean;
  error: string | null;
  context: MentorContext | null;
  settings: MentorSettings;
  conversationHistory: MentorMessage[][];
  currentConversationIndex: number;
  lastResponse: MentorResponse | null;
}

interface MentorActions {
  setMode: (mode: MentorMode) => void;
  setContext: (context: MentorContext | null) => void;
  updateContext: (partial: Partial<MentorContext>) => void;
  addMessage: (message: MentorMessage) => void;
  updateMessage: (id: string, updates: Partial<MentorMessage>) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSettings: (settings: Partial<MentorSettings>) => void;
  resetSettings: () => void;
  setLastResponse: (response: MentorResponse | null) => void;
  addConversation: (messages: MentorMessage[]) => void;
  setConversationIndex: (index: number) => void;
  undo: () => void;
  redo: () => void;
  rateMessage: (id: string, rating: "helpful" | "not-helpful") => void;
}

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useMentorStore = create<MentorState & MentorActions>()(
  devtools(
    persist(
      (set, get) => ({
        messages: [],
        currentMode: "explain-line",
        isLoading: false,
        error: null,
        context: null,
        settings: DEFAULT_MENTOR_SETTINGS,
        conversationHistory: [[]],
        currentConversationIndex: 0,
        lastResponse: null,

        setMode: (mode) => set({ currentMode: mode }, false, "setMode"),

        setContext: (context) => set({ context }, false, "setContext"),

        updateContext: (partial) =>
          set(
            (state) => ({ context: state.context ? { ...state.context, ...partial } : null }),
            false,
            "updateContext"
          ),

        addMessage: (message) =>
          set(
            (state) => ({
              messages: [...state.messages, { ...message, id: message.id || generateId() }],
            }),
            false,
            "addMessage"
          ),

        updateMessage: (id, updates) =>
          set(
            (state) => ({
              messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
            }),
            false,
            "updateMessage"
          ),

        removeMessage: (id) =>
          set(
            (state) => ({
              messages: state.messages.filter((m) => m.id !== id),
            }),
            false,
            "removeMessage"
          ),

        clearMessages: () => set({ messages: [] }, false, "clearMessages"),

        setLoading: (isLoading) => set({ isLoading }, false, "setLoading"),

        setError: (error) => set({ error }, false, "setError"),

        setSettings: (settings) =>
          set(
            (state) => ({ settings: { ...state.settings, ...settings } }),
            false,
            "setSettings"
          ),

        resetSettings: () => set({ settings: DEFAULT_MENTOR_SETTINGS }, false, "resetSettings"),

        setLastResponse: (lastResponse) => set({ lastResponse }, false, "setLastResponse"),

        addConversation: (messages) =>
          set(
            (state) => {
              const newHistory = state.conversationHistory.slice(0, state.currentConversationIndex + 1);
              newHistory.push(messages);
              return {
                conversationHistory: newHistory.slice(-50),
                currentConversationIndex: newHistory.length - 1,
                messages,
              };
            },
            false,
            "addConversation"
          ),

        setConversationIndex: (index) =>
          set(
            (state) => {
              if (index >= 0 && index < state.conversationHistory.length) {
                return {
                  currentConversationIndex: index,
                  messages: state.conversationHistory[index],
                };
              }
              return state;
            },
            false,
            "setConversationIndex"
          ),

        undo: () =>
          set(
            (state) => {
              if (state.currentConversationIndex > 0) {
                const newIndex = state.currentConversationIndex - 1;
                return {
                  currentConversationIndex: newIndex,
                  messages: state.conversationHistory[newIndex],
                };
              }
              return state;
            },
            false,
            "undo"
          ),

        redo: () =>
          set(
            (state) => {
              if (state.currentConversationIndex < state.conversationHistory.length - 1) {
                const newIndex = state.currentConversationIndex + 1;
                return {
                  currentConversationIndex: newIndex,
                  messages: state.conversationHistory[newIndex],
                };
              }
              return state;
            },
            false,
            "redo"
          ),

        rateMessage: (id, rating) =>
          set(
            (state) => ({
              messages: state.messages.map((m) =>
                m.id === id ? { ...m, rating } : m
              ),
            }),
            false,
            "rateMessage"
          ),
      }),
      {
        name: "mentor-store",
        partialize: (state) => ({
          settings: state.settings,
          currentMode: state.currentMode,
          conversationHistory: state.conversationHistory.slice(-10),
          currentConversationIndex: 0,
        }),
      }
    ),
    { name: "MentorStore" }
  )
);

export const useMentorMessages = () => useMentorStore((state) => state.messages);
export const useMentorMode = () => useMentorStore((state) => state.currentMode);
export const useMentorLoading = () => useMentorStore((state) => state.isLoading);
export const useMentorError = () => useMentorStore((state) => state.error);
export const useMentorContext = () => useMentorStore((state) => state.context);
export const useMentorSettings = () => useMentorStore((state) => state.settings);
export const useMentorLastResponse = () => useMentorStore((state) => state.lastResponse);
export const useMentorConversationHistory = () => useMentorStore((state) => state.conversationHistory);
export const useMentorConversationIndex = () => useMentorStore((state) => state.currentConversationIndex);

export const useMentorActions = () =>
  useMentorStore((state) => ({
    setMode: state.setMode,
    setContext: state.setContext,
    updateContext: state.updateContext,
    addMessage: state.addMessage,
    updateMessage: state.updateMessage,
    removeMessage: state.removeMessage,
    clearMessages: state.clearMessages,
    setLoading: state.setLoading,
    setError: state.setError,
    setSettings: state.setSettings,
    resetSettings: state.resetSettings,
    setLastResponse: state.setLastResponse,
    addConversation: state.addConversation,
    setConversationIndex: state.setConversationIndex,
    undo: state.undo,
    redo: state.redo,
    rateMessage: state.rateMessage,
  }));

