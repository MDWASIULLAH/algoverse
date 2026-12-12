import { useEffect, useRef, useCallback, useState } from "react";
import * as monaco from "monaco-editor";

interface MonacoState {
  monacoInstance: typeof monaco | null;
  isReady: boolean;
  registerLanguage: (language: string, config: monaco.languages.LanguageConfiguration) => void;
  registerTheme: (name: string, theme: monaco.editor.IStandaloneThemeData) => void;
  setTheme: (theme: string) => void;
}

let globalMonaco: typeof monaco | null = null;
let isInitialized = false;
const initializationPromise: Promise<typeof monaco> | null = null;

export function useMonaco(): MonacoState {
  const [monacoInstance, setMonacoInstance] = useState<typeof monaco | null>(globalMonaco);
  const [isReady, setIsReady] = useState(isInitialized);

  const registerLanguage = useCallback((language: string, config: monaco.languages.LanguageConfiguration) => {
    if (!monacoInstance) return;
    monacoInstance.languages.register({ id: language });
    monacoInstance.languages.setLanguageConfiguration(language, config);
  }, [monacoInstance]);

  const registerTheme = useCallback((name: string, theme: monaco.editor.IStandaloneThemeData) => {
    if (!monacoInstance) return;
    monacoInstance.editor.defineTheme(name, theme);
  }, [monacoInstance]);

  const setTheme = useCallback((theme: string) => {
    if (!monacoInstance) return;
    monacoInstance.editor.setTheme(theme);
  }, [monacoInstance]);

  useEffect(() => {
    if (globalMonaco && isInitialized) {
      setMonacoInstance(globalMonaco);
      setIsReady(true);
      return;
    }

    let mounted = true;

    const initMonaco = async () => {
      try {
        const mod = await import("monaco-editor");
        globalMonaco = mod;
        if (mounted) {
          setMonacoInstance(mod);
          setIsReady(true);
        }
        isInitialized = true;
      } catch (error) {
        console.error("Failed to load Monaco Editor:", error);
      }
    };

    initMonaco();

    return () => {
      mounted = false;
    };
  }, []);

  return {
    monacoInstance,
    isReady,
    registerLanguage,
    registerTheme,
    setTheme,
  };
}

export function useMonacoWorker() {
  const [workerUrl, setWorkerUrl] = useState<string>("");

  useEffect(() => {
    const setupWorkers = async () => {
      const monaco = await import("monaco-editor");
      const baseUrl = `${window.location.origin}/monaco-editor-worker/`;

      monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true);
      monaco.languages.typescript.javascriptDefaults.setEagerModelSync(true);

      setWorkerUrl(baseUrl);
    };

    setupWorkers();
  }, []);

  return workerUrl;
}

import { useState } from "react";