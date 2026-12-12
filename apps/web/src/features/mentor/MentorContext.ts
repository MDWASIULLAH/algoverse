import { SourceLocation, VariableValue, TraceEvent, Language, ExecutionStatus, TraceFrame, CallFrame } from "@algoverse/trace-schema";
import { MentorContext, Diagnostic, TestResult } from "./types";

export interface ContextGathererOptions {
  sourceCode: string;
  language: Language;
  activeFrameIndex: number | null;
  frames: TraceFrame[];
  highlightedLine: number | null;
  selectedCode: string | null;
  variables: Map<string, VariableValue>;
  diagnostics: Diagnostic[];
  testResults: TestResult[];
  callStack: CallFrame[];
  executionStatus: ExecutionStatus;
  userLevel: "beginner" | "intermediate" | "advanced";
  userLanguage: "en" | "hi";
}

export function gatherMentorContext(options: ContextGathererOptions): MentorContext {
  return {
    sourceCode: options.sourceCode,
    language: options.language,
    activeFrameIndex: options.activeFrameIndex,
    frames: options.frames,
    highlightedLine: options.highlightedLine,
    selectedCode: options.selectedCode,
    variables: options.variables,
    diagnostics: options.diagnostics,
    testResults: options.testResults,
    callStack: options.callStack,
    executionStatus: options.executionStatus,
    userLevel: options.userLevel,
    userLanguage: options.userLanguage,
  };
}

export function getCurrentLine(context: MentorContext): string | null {
  if (context.highlightedLine === null) return null;
  const lines = context.sourceCode.split("\n");
  if (context.highlightedLine > 0 && context.highlightedLine <= lines.length) {
    return lines[context.highlightedLine - 1];
  }
  return null;
}

export function getCurrentFrame(context: MentorContext): TraceFrame | null {
  if (context.activeFrameIndex === null) return null;
  if (context.activeFrameIndex < 0 || context.activeFrameIndex >= context.frames.length) return null;
  return context.frames[context.activeFrameIndex];
}

export function getVariablesAtFrame(context: MentorContext): Map<string, VariableValue> {
  const frame = getCurrentFrame(context);
  if (!frame) return context.variables;
  return frame.variables;
}

export function getCallStackAtFrame(context: MentorContext): CallFrame[] {
  const frame = getCurrentFrame(context);
  if (!frame) return context.callStack;
  return frame.callStack;
}

export function getDiagnosticsForLine(context: MentorContext, line: number): Diagnostic[] {
  return context.diagnostics.filter((d) => d.line === line);
}

export function getTestResultsSummary(context: MentorContext): {
  total: number;
  passed: number;
  failed: number;
  errors: number;
} {
  const results = context.testResults;
  return {
    total: results.length,
    passed: results.filter((r) => r.status === "passed").length,
    failed: results.filter((r) => r.status === "failed").length,
    errors: results.filter((r) => r.status === "error" || r.status === "compile-error" || r.status === "runtime-error").length,
  };
}

export function formatContextForPrompt(context: MentorContext, mode: string): string {
  const parts: string[] = [];

  parts.push(`Language: ${context.language}`);
  parts.push(`User Level: ${context.userLevel}`);
  parts.push(`User Language: ${context.userLanguage === "en" ? "English" : "Hindi"}`);
  parts.push(`Execution Status: ${context.executionStatus}`);

  if (context.highlightedLine !== null) {
    parts.push(`Current Line: ${context.highlightedLine}`);
    const currentLine = getCurrentLine(context);
    if (currentLine) parts.push(`Line Content: ${currentLine.trim()}`);
  }

  if (context.selectedCode) {
    parts.push(`Selected Code:\n${context.selectedCode}`);
  }

  const frame = getCurrentFrame(context);
  if (frame) {
    parts.push(`Current Frame: ${frame.frameId}`);
    parts.push(`Frame Location: ${frame.location.file}:${frame.location.line}`);
    if (frame.location.function) {
      parts.push(`Current Function: ${frame.location.function}`);
    }
  }

  const vars = getVariablesAtFrame(context);
  if (vars.size > 0) {
    const varEntries = Array.from(vars.entries()).slice(0, 20);
    parts.push("Variables:");
    for (const [name, value] of varEntries) {
      parts.push(`  ${name}: ${formatVariableValue(value)}`);
    }
    if (vars.size > 20) {
      parts.push(`  ... and ${vars.size - 20} more variables`);
    }
  }

  const callStack = getCallStackAtFrame(context);
  if (callStack.length > 0) {
    parts.push("Call Stack:");
    for (const frame of callStack.slice(0, 10)) {
      parts.push(`  ${frame.function} at ${frame.location.file}:${frame.location.line}`);
    }
  }

  const testSummary = getTestResultsSummary(context);
  if (testSummary.total > 0) {
    parts.push(`Test Results: ${testSummary.passed}/${testSummary.total} passed`);
    if (testSummary.failed > 0 || testSummary.errors > 0) {
      const failedTests = context.testResults.filter((r) => r.status !== "passed").slice(0, 3);
      for (const test of failedTests) {
        parts.push(`  Failed: ${test.name} - ${test.errorMessage || "Wrong output"}`);
      }
    }
  }

  const relevantDiagnostics = context.diagnostics.filter(
    (d) => d.severity === "error" || d.severity === "warning"
  ).slice(0, 5);
  if (relevantDiagnostics.length > 0) {
    parts.push("Diagnostics:");
    for (const diag of relevantDiagnostics) {
      parts.push(`  Line ${diag.line}: ${diag.message} (${diag.severity})`);
    }
  }

  return parts.join("\n");
}

function formatVariableValue(value: VariableValue): string {
  if (value.value !== undefined) {
    if (typeof value.value === "string") return `"${value.value}"`;
    return String(value.value);
  }
  if (value.display) return value.display;
  if (value.refId) return `<ref:${value.refId}>`;
  if (value.length !== undefined) return `[Array(${value.length})]`;
  return value.typeName || value.type;
}

export function createContextSnapshot(context: MentorContext): Partial<MentorContext> {
  return {
    sourceCode: context.sourceCode,
    language: context.language,
    activeFrameIndex: context.activeFrameIndex,
    highlightedLine: context.highlightedLine,
    selectedCode: context.selectedCode,
    variables: new Map(context.variables),
    diagnostics: [...context.diagnostics],
    testResults: [...context.testResults],
    callStack: [...context.callStack],
    executionStatus: context.executionStatus,
    userLevel: context.userLevel,
    userLanguage: context.userLanguage,
  };
}

