export type TestCaseStatus = "passed" | "failed" | "error" | "timeout" | "memory-limit" | "output-limit" | "compile-error" | "runtime-error";

export interface TestCase {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
  timeoutMs: number;
  memoryLimitKb: number;
}

export interface TestResult {
  testCaseId: string;
  name: string;
  status: TestCaseStatus;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  runtimeMs: number;
  memoryKb: number;
  errorMessage?: string;
  stackTrace?: string;
}

export interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number;
  exitCode: number;
  timedOut: boolean;
  memoryExceeded: boolean;
}

export interface ProblemSpec {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard" | "expert";
  constraints: string;
  examples: { input: string; output: string; explanation?: string }[];
  testCases: TestCase[];
  starterCode: Record<string, string>;
  hints: { level: number; content: string; unlocked: boolean }[];
  timeLimitMs: number;
  memoryLimitKb: number;
  allowedLanguages: string[];
}

export interface LanguageConfig {
  name: string;
  extension: string;
  compileCommand?: string;
  runCommand: string;
  version: string;
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageConfig> = {
  python: {
    name: "Python",
    extension: "py",
    runCommand: "python3 {file}",
    version: "3.11",
  },
  javascript: {
    name: "JavaScript",
    extension: "js",
    runCommand: "node {file}",
    version: "20.x",
  },
  typescript: {
    name: "TypeScript",
    extension: "ts",
    compileCommand: "tsc {file}",
    runCommand: "node {file}.js",
    version: "5.x",
  },
  cpp: {
    name: "C++",
    extension: "cpp",
    compileCommand: "g++ -std=c++17 -O2 -pipe -static -s {file} -o {file}.out",
    runCommand: "{file}.out",
    version: "13.x",
  },
  java: {
    name: "Java",
    extension: "java",
    compileCommand: "javac {file}",
    runCommand: "java {className}",
    version: "21.x",
  },
  go: {
    name: "Go",
    extension: "go",
    runCommand: "go run {file}",
    version: "1.22",
  },
  rust: {
    name: "Rust",
    extension: "rs",
    compileCommand: "rustc -O {file} -o {file}.out",
    runCommand: "{file}.out",
    version: "1.77",
  },
  c: {
    name: "C",
    extension: "c",
    compileCommand: "gcc -std=c11 -O2 -pipe -static -s {file} -o {file}.out",
    runCommand: "{file}.out",
    version: "13.x",
  },
  csharp: {
    name: "C#",
    extension: "cs",
    compileCommand: "dotnet build {project}",
    runCommand: "dotnet run --project {project}",
    version: "8.x",
  },
};

export function getLanguageConfig(language: string): LanguageConfig | undefined {
  return SUPPORTED_LANGUAGES[language.toLowerCase()];
}

export function normalizeOutput(output: string): string {
  return output
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim()
    .replace(/\s+$/gm, "");
}

export function compareOutputs(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

export function compareOutputsFlexible(actual: string, expected: string): boolean {
  const normActual = normalizeOutput(actual);
  const normExpected = normalizeOutput(expected);

  if (normActual === normExpected) return true;

  const actualLines = normActual.split("\n").map((l) => l.trim()).filter(Boolean);
  const expectedLines = normExpected.split("\n").map((l) => l.trim()).filter(Boolean);

  if (actualLines.length !== expectedLines.length) return false;

  for (let i = 0; i < actualLines.length; i++) {
    const a = actualLines[i];
    const e = expectedLines[i];

    if (a === e) continue;

    const numA = parseFloat(a);
    const numE = parseFloat(e);
    if (!isNaN(numA) && !isNaN(numE)) {
      if (Math.abs(numA - numE) < 1e-9) continue;
    }

    return false;
  }

  return true;
}

export interface TestEngineOptions {
  timeLimitMs: number;
  memoryLimitKb: number;
  language: string;
  workingDir: string;
}

export class TestEngine {
  private options: TestEngineOptions;

  constructor(options: TestEngineOptions) {
    this.options = options;
  }

  async runTest(code: string, testCase: TestCase): Promise<TestResult> {
    const startTime = Date.now();

    try {
      const result = await this.executeCode(code, testCase.input);
      const runtimeMs = Date.now() - startTime;

      if (result.timedOut) {
        return {
          testCaseId: testCase.id,
          name: testCase.name,
          status: "timeout",
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: "",
          runtimeMs: this.options.timeLimitMs,
          memoryKb: 0,
          errorMessage: `Time limit exceeded (${this.options.timeLimitMs}ms)`,
        };
      }

      if (result.memoryExceeded) {
        return {
          testCaseId: testCase.id,
          name: testCase.name,
          status: "memory-limit",
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: "",
          runtimeMs,
          memoryKb: this.options.memoryLimitKb,
          errorMessage: `Memory limit exceeded (${this.options.memoryLimitKb}KB)`,
        };
      }

      if (result.exitCode !== 0) {
        return {
          testCaseId: testCase.id,
          name: testCase.name,
          status: "runtime-error",
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: result.stdout,
          runtimeMs,
          memoryKb: result.memoryKb,
          errorMessage: result.stderr || "Runtime error",
          stackTrace: result.stderr,
        };
      }

      const passed = compareOutputsFlexible(result.stdout, testCase.expectedOutput);

      return {
        testCaseId: testCase.id,
        name: testCase.name,
        status: passed ? "passed" : "failed",
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: result.stdout,
        runtimeMs,
        memoryKb: result.memoryKb,
      };
    } catch (error) {
      return {
        testCaseId: testCase.id,
        name: testCase.name,
        status: "error",
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: "",
        runtimeMs: Date.now() - startTime,
        memoryKb: 0,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        stackTrace: error instanceof Error ? error.stack : undefined,
      };
    }
  }

  async runAllTests(code: string, testCases: TestCase[]): Promise<TestResult[]> {
    const results: TestResult[] = [];

    for (const testCase of testCases) {
      const result = await this.runTest(code, testCase);
      results.push(result);

      if (result.status === "timeout" || result.status === "memory-limit" || result.status === "compile-error") {
        break;
      }
    }

    return results;
  }

  private async executeCode(code: string, input: string): Promise<ExecutionResult> {
    return {
      success: false,
      stdout: "",
      stderr: "Test engine not implemented - requires execution worker",
      runtimeMs: 0,
      memoryKb: 0,
      exitCode: -1,
      timedOut: false,
      memoryExceeded: false,
    };
  }
}

export function createTestEngine(options: TestEngineOptions): TestEngine {
  return new TestEngine(options);
}
