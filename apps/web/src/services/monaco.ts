import * as monaco from "monaco-editor";
import * as traceSchema from "@algoverse/trace-schema";
import { getAllLanguages, getLanguageByExtension } from "@algoverse/simulation-engine";

export function registerMonacoLanguages(monacoInstance: typeof monaco): void {
  // Register all languages from the registry
  const languages = getAllLanguages();

  languages.forEach((lang) => {
    if (!monacoInstance.languages.getLanguages().find((l) => l.id === lang.id)) {
      monacoInstance.languages.register({
        id: lang.id,
        extensions: lang.extensions,
        aliases: lang.aliases,
        mimetypes: lang.mimeTypes,
      });
    }
  });

  // Configure language-specific settings
  configurePython(monacoInstance);
  configureJavaScript(monacoInstance);
  configureTypeScript(monacoInstance);
  configureCLike(monacoInstance, ["cpp", "java", "dart", "c", "csharp"]);
  configureGo(monacoInstance);
  configureRust(monacoInstance);
  configureRuby(monacoInstance);
  configurePHP(monacoInstance);
  configureSwift(monacoInstance);
  configureKotlin(monacoInstance);
  configureScala(monacoInstance);
  configureHaskell(monacoInstance);
  configureLua(monacoInstance);
  configureBash(monacoInstance);
  configureR(monacoInstance);
  configureDart(monacoInstance);
  configureElixir(monacoInstance);
  configureJulia(monacoInstance);
  configurePerl(monacoInstance);
}

function configurePython(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("python", {
    comments: { lineComment: "#", blockComment: ['"""', '"""'] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
      { open: '"""', close: '"""', notIn: ["string"] },
      { open: "'''", close: "'''", notIn: ["string"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(def|class|if|for|while|try|with|async def|async for|async with)\b.*:$/,
        end: /^\s*$/,
      },
    },
    onEnterRules: [
      {
        beforeText: /^\s*(def|class|if|elif|else|for|while|try|except|finally|with|async def|async for|async with)\b.*:\s*$/,
        action: { indentAction: monacoInstance.languages.IndentAction.Indent },
      },
      {
        beforeText: /^\s*(return|break|continue|raise|pass)\b/,
        action: { indentAction: monacoInstance.languages.IndentAction.None },
      },
    ],
    wordPattern: /(-?\d*\.\d\w*)|([^\`\~\!\@\#\%\^\&\*\(\)\-\=\+\[\{\]\}\\\|\;\:\'\"\,\.\<\>\/\?\s]+)/g,
  });
}

function configureJavaScript(monacoInstance: typeof monaco): void {
  const config = getCLikeConfig(monacoInstance);
  monacoInstance.languages.setLanguageConfiguration("javascript", config);
}

function configureTypeScript(monacoInstance: typeof monaco): void {
  const config = getCLikeConfig(monacoInstance);
  monacoInstance.languages.setLanguageConfiguration("typescript", config);
}

function configureCLike(
  monacoInstance: typeof monaco,
  langs: string[]
): void {
  const config = getCLikeConfig(monacoInstance);
  langs.forEach((lang) => {
    monacoInstance.languages.setLanguageConfiguration(lang, config);
  });
}

function getCLikeConfig(monacoInstance: typeof monaco) {
  return {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
      { open: "`", close: "`", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: "`", close: "`" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  };
}

function configureGo(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("go", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
      { open: "`", close: "`", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: "`", close: "`" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureRust(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("rust", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureRuby(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("ruby", {
    comments: { lineComment: "#", blockComment: ["=begin", "=end"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
      { open: "do", close: "end", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(def|class|module|if|unless|case|while|until|for|begin|do)\b/,
        end: /^\s*(end)\b/,
      },
    },
  });
}

function configurePHP(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("php", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureSwift(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("swift", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureKotlin(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("kotlin", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureScala(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("scala", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureHaskell(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("haskell", {
    comments: { lineComment: "--", blockComment: ["{-", "-}"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(do|where|let|of|if|then|else|case|data|type|class|instance)\b/,
        end: /^\s*$/,
      },
    },
  });
}

function configureLua(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("lua", {
    comments: { lineComment: "--", blockComment: ["--[[", "]]"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
      { open: "[[", close: "]]", notIn: ["string"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(function|if|for|while|repeat|do|then)\b/,
        end: /^\s*(end)\b/,
      },
    },
  });
}

function configureBash(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("bash", {
    comments: { lineComment: "#" },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(if|for|while|until|case|function|select)\b/,
        end: /^\s*(fi|done|esac)\b/,
      },
    },
  });
}

function configureR(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("r", {
    comments: { lineComment: "#" },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureDart(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("dart", {
    comments: { lineComment: "//", blockComment: ["/*", "*/"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

function configureElixir(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("elixir", {
    comments: { lineComment: "#" },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(def|defmodule|defp|if|unless|case|cond|fn|do)\b/,
        end: /^\s*(end)\b/,
      },
    },
  });
}

function configureJulia(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("julia", {
    comments: { lineComment: "#", blockComment: ["#=", "=#"] },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: /^\s*(function|if|for|while|try|catch|finally|begin|let|do)\b/,
        end: /^\s*(end)\b/,
      },
    },
  });
}

function configurePerl(monacoInstance: typeof monaco): void {
  monacoInstance.languages.setLanguageConfiguration("perl", {
    comments: { lineComment: "#" },
    brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string", "comment"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: { markers: { start: /\{\s*$/, end: /^\s*\}$/ } },
  });
}

export function configureMonacoWorkers(monacoInstance: typeof monaco): void {
  const baseUrl = `${window.location.origin}/monaco-editor-worker/`;

  monacoInstance.languages.typescript.typescriptDefaults.setEagerModelSync(true);
  monacoInstance.languages.typescript.javascriptDefaults.setEagerModelSync(true);

  monacoInstance.languages.typescript.typescriptDefaults.setCompilerOptions({
    target: monacoInstance.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    moduleResolution: monacoInstance.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monacoInstance.languages.typescript.ModuleKind.ESNext,
    noEmit: true,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    forceConsistentCasingInFileNames: true,
    strict: true,
    skipLibCheck: true,
  });

  monacoInstance.languages.typescript.javascriptDefaults.setCompilerOptions({
    target: monacoInstance.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    moduleResolution: monacoInstance.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monacoInstance.languages.typescript.ModuleKind.ESNext,
    noEmit: true,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    forceConsistentCasingInFileNames: true,
    strict: true,
    skipLibCheck: true,
  });
}

export function defineAlgoVerseThemes(monacoInstance: typeof monaco): void {
  monacoInstance.editor.defineTheme("algoverse-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "#8b949e", fontStyle: "italic" },
      { token: "keyword", foreground: "#ff7b72" },
      { token: "keyword.control", foreground: "#ff7b72" },
      { token: "keyword.operator", foreground: "#ff7b72" },
      { token: "string", foreground: "#a5d6ff" },
      { token: "number", foreground: "#79c0ff" },
      { token: "regexp", foreground: "#a5d6ff" },
      { token: "function", foreground: "#d2a8ff" },
      { token: "variable", foreground: "#ffa657" },
      { token: "type", foreground: "#ff7b72" },
      { token: "class", foreground: "#ff7b72" },
      { token: "operator", foreground: "#ff7b72" },
      { token: "punctuation", foreground: "#c9d1d9" },
      { token: "constant", foreground: "#79c0ff" },
      { token: "invalid", foreground: "#f85149" },
    ],
    colors: {
      "editor.background": "#0d1117",
      "editor.foreground": "#e6edf3",
      "editor.lineHighlightBackground": "#161b22",
      "editor.selectionBackground": "rgba(96, 165, 250, 0.3)",
      "editorCursor.foreground": "#60a5fa",
      "editorWhitespace.foreground": "#30363d",
      "editorIndentGuide.background": "#30363d",
      "editorIndentGuide.activeBackground": "#484f58",
      "editorLineNumber.foreground": "#484f58",
      "editorLineNumber.activeForeground": "#c9d1d9",
      "editorBracketMatch.background": "rgba(245, 158, 11, 0.5)",
      "editor.findMatchBackground": "rgba(245, 158, 11, 0.3)",
      "editor.wordHighlightBackground": "rgba(96, 165, 250, 0.2)",
      "editor.minimapSliderBackground": "#484f58",
      "scrollbarSlider.background": "#30363d",
      "scrollbarSlider.hoverBackground": "#484f58",
    },
  });

  monacoInstance.editor.defineTheme("algoverse-light", {
    base: "vs-light",
    inherit: true,
    rules: [
      { token: "comment", foreground: "#6a737d", fontStyle: "italic" },
      { token: "keyword", foreground: "#cf222e" },
      { token: "keyword.control", foreground: "#cf222e" },
      { token: "keyword.operator", foreground: "#cf222e" },
      { token: "string", foreground: "#0a3069" },
      { token: "number", foreground: "#005cc5" },
      { token: "regexp", foreground: "#0a3069" },
      { token: "function", foreground: "#8250df" },
      { token: "variable", foreground: "#9a6700" },
      { token: "type", foreground: "#cf222e" },
      { token: "class", foreground: "#cf222e" },
      { token: "operator", foreground: "#cf222e" },
      { token: "punctuation", foreground: "#24292f" },
      { token: "constant", foreground: "#005cc5" },
      { token: "invalid", foreground: "#cb2431" },
    ],
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#24292f",
      "editor.lineHighlightBackground": "#f6f8fa",
      "editor.selectionBackground": "rgba(59, 130, 246, 0.3)",
      "editorCursor.foreground": "#2563eb",
      "editorWhitespace.foreground": "#d0d7de",
      "editorIndentGuide.background": "#d0d7de",
      "editorIndentGuide.activeBackground": "#8c959f",
      "editorLineNumber.foreground": "#8c959f",
      "editorLineNumber.activeForeground": "#24292f",
      "editorBracketMatch.background": "rgba(217, 119, 6, 0.5)",
      "editor.findMatchBackground": "rgba(217, 119, 6, 0.3)",
      "editor.wordHighlightBackground": "rgba(59, 130, 246, 0.2)",
      "editor.minimapSliderBackground": "#8c959f",
      "scrollbarSlider.background": "#d0d7de",
      "scrollbarSlider.hoverBackground": "#8c959f",
    },
  });
}

export function getLanguageExtension(language: traceSchema.Language): string {
  const extensions: Record<traceSchema.Language, string> = {
    python: "py",
    javascript: "js",
    typescript: "ts",
    cpp: "cpp",
    java: "java",
    dart: "dart",
    go: "go",
    rust: "rs",
    c: "c",
    csharp: "cs",
  };
  return extensions[language] || "txt";
}

export function getLanguageFromExtension(extension: string): traceSchema.Language {
  const languages = getAllLanguages();
  const lang = languages.find((l) => l.extensions.includes(`.${extension.toLowerCase()}`));
  return (lang?.id as traceSchema.Language) || "python";
}

export function getAllSupportedLanguages(): traceSchema.Language[] {
  return getAllLanguages().map((l) => l.id as traceSchema.Language);
}

