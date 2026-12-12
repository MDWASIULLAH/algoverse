export type TestCaseStatus = "passed" | "failed" | "error" | "timeout" | "memory-limit" | "output-limit" | "compile-error" | "runtime-error";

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

export interface AggregatedTestResult {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  errorTests: number;
  timeoutTests: number;
  memoryLimitTests: number;
  score: number;
  overallStatus: TestCaseStatus;
  totalRuntimeMs: number;
  peakMemoryKb: number;
  results: TestResult[];
}

export function aggregateResults(results: TestResult[]): AggregatedTestResult {
  const statusCounts = results.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    },
    {} as Record<TestCaseStatus, number>
  );

  const totalTests = results.length;
  const passedTests = statusCounts.passed || 0;
  const failedTests = statusCounts.failed || 0;
  const errorTests = (statusCounts.error || 0) + (statusCounts["compile-error"] || 0) + (statusCounts["runtime-error"] || 0);
  const timeoutTests = statusCounts.timeout || 0;
  const memoryLimitTests = statusCounts["memory-limit"] || 0;

  const totalRuntimeMs = results.reduce((sum, r) => sum + r.runtimeMs, 0);
  const peakMemoryKb = Math.max(...results.map((r) => r.memoryKb), 0);

  let overallStatus: TestCaseStatus = "passed";
  if (statusCounts["compile-error"]) overallStatus = "compile-error";
  else if (statusCounts.timeout) overallStatus = "timeout";
  else if (statusCounts["memory-limit"]) overallStatus = "memory-limit";
  else if (statusCounts["runtime-error"]) overallStatus = "runtime-error";
  else if (statusCounts.error) overallStatus = "error";
  else if (statusCounts.failed) overallStatus = "failed";

  const score = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

  return {
    totalTests,
    passedTests,
    failedTests,
    errorTests,
    timeoutTests,
    memoryLimitTests,
    score,
    overallStatus,
    totalRuntimeMs,
    peakMemoryKb,
    results,
  };
}

export function formatTestSummary(aggregated: AggregatedTestResult): string {
  const { totalTests, passedTests, score, overallStatus, totalRuntimeMs, peakMemoryKb } = aggregated;

  let statusIcon = "?";
  let statusColor = "green";
  if (overallStatus === "failed") { statusIcon = "?"; statusColor = "red"; }
  else if (overallStatus === "timeout") { statusIcon = "?"; statusColor = "yellow"; }
  else if (overallStatus === "memory-limit") { statusIcon = "??"; statusColor = "yellow"; }
  else if (overallStatus === "compile-error") { statusIcon = "??"; statusColor = "red"; }
  else if (overallStatus === "runtime-error") { statusIcon = "??"; statusColor = "red"; }
  else if (overallStatus === "error") { statusIcon = "?"; statusColor = "red"; }

  return `${statusIcon} ${passedTests}/${totalTests} passed (${score}%) | ${totalRuntimeMs}ms | ${peakMemoryKb}KB`;
}

export function getFailedTests(results: TestResult[]): TestResult[] {
  return results.filter((r) => r.status !== "passed");
}

export function getPassedTests(results: TestResult[]): TestResult[] {
  return results.filter((r) => r.status === "passed");
}

export function getTestsByStatus(results: TestResult[], status: TestCaseStatus): TestResult[] {
  return results.filter((r) => r.status === status);
}

export function compareTestResults(before: TestResult[], after: TestResult[]): {
  improved: TestResult[];
  regressed: TestResult[];
  unchanged: TestResult[];
} {
  const improved: TestResult[] = [];
  const regressed: TestResult[] = [];
  const unchanged: TestResult[] = [];

  const afterMap = new Map(after.map((r) => [r.testCaseId, r]));

  for (const beforeResult of before) {
    const afterResult = afterMap.get(beforeResult.testCaseId);
    if (!afterResult) {
      unchanged.push(beforeResult);
      continue;
    }

    const beforePassed = beforeResult.status === "passed";
    const afterPassed = afterResult.status === "passed";

    if (!beforePassed && afterPassed) {
      improved.push(afterResult);
    } else if (beforePassed && !afterPassed) {
      regressed.push(afterResult);
    } else {
      unchanged.push(afterResult);
    }
  }

  return { improved, regressed, unchanged };
}

export interface TestRunMetadata {
  problemId: string;
  language: string;
  codeHash: string;
  timestamp: Date;
  durationMs: number;
  environment: {
    os: string;
    runtime: string;
    version: string;
  };
}

export interface DetailedTestResult extends TestResult {
  diff?: DiffResult;
  score: number;
}

export interface DiffResult {
  type: "exact" | "whitespace" | "numeric" | "order" | "missing" | "extra";
  message: string;
  expectedLine?: string;
  actualLine?: string;
  lineNumber?: number;
}

export function computeDiff(expected: string, actual: string): DiffResult {
  const normExpected = expected.trim();
  const normActual = actual.trim();

  if (normExpected === normActual) {
    return { type: "exact", message: "Outputs match exactly" };
  }

  const expLines = normExpected.split("\n").map((l) => l.trim()).filter(Boolean);
  const actLines = normActual.split("\n").map((l) => l.trim()).filter(Boolean);

  if (expLines.length === actLines.length) {
    for (let i = 0; i < expLines.length; i++) {
      if (expLines[i] !== actLines[i]) {
        const numExp = parseFloat(expLines[i]);
        const numAct = parseFloat(actLines[i]);
        if (!isNaN(numExp) && !isNaN(numAct)) {
          return {
            type: "numeric",
            message: `Numeric difference at line ${i + 1}: expected ${numExp}, got ${numAct}`,
            expectedLine: expLines[i],
            actualLine: actLines[i],
            lineNumber: i + 1,
          };
        }
        return {
          type: "exact",
          message: `Difference at line ${i + 1}`,
          expectedLine: expLines[i],
          actualLine: actLines[i],
          lineNumber: i + 1,
        };
      }
    }
  }

  if (expLines.length < actLines.length) {
    return {
      type: "extra",
      message: `Extra output lines (expected ${expLines.length}, got ${actLines.length})`,
    };
  }

  if (expLines.length > actLines.length) {
    return {
      type: "missing",
      message: `Missing output lines (expected ${expLines.length}, got ${actLines.length})`,
    };
  }

  const expSet = new Set(expLines);
  const actSet = new Set(actLines);
  if (expSet.size === actSet.size && [...expSet].every((v) => actSet.has(v))) {
    return { type: "order", message: "Output lines match but in different order" };
  }

  return { type: "exact", message: "Outputs differ" };
}

export interface TestCaseForScore {
  testCaseId: string;
  name: string;
  weight: number;
}

export function calculateScore(results: TestResult[], testCases: TestCaseForScore[]): number {
  if (testCases.length === 0) return 0;

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const testCase of testCases) {
    const result = results.find((r) => r.testCaseId === testCase.testCaseId || r.name === testCase.name);
    totalWeight += testCase.weight;

    if (result && result.status === "passed") {
      earnedWeight += testCase.weight;
    }
  }

  return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
}

export function determineOverallStatus(results: TestResult[]): TestCaseStatus {
  if (results.length === 0) return "error";

  const statuses = results.map((r) => r.status);

  if (statuses.includes("compile-error")) return "compile-error";
  if (statuses.includes("timeout")) return "timeout";
  if (statuses.includes("memory-limit")) return "memory-limit";
  if (statuses.includes("runtime-error")) return "runtime-error";
  if (statuses.includes("error")) return "error";
  if (statuses.includes("failed")) return "failed";

  return "passed";
}

export function createTestRunReport(
  aggregated: AggregatedTestResult,
  metadata: TestRunMetadata
): string {
  const lines = [
    "# Test Run Report",
    "",
    `**Problem:** ${metadata.problemId}`,
    `**Language:** ${metadata.language}`,
    `**Timestamp:** ${metadata.timestamp.toISOString()}`,
    `**Duration:** ${metadata.durationMs}ms`,
    "",
    "## Summary",
    "",
    formatTestSummary(aggregated),
    "",
    "## Details",
    "",
    "| Test | Status | Runtime | Memory |",
    "|------|--------|---------|--------|",
  ];

  for (const result of aggregated.results) {
    const statusIcon = result.status === "passed" ? "?" : "?";
    lines.push(`| ${result.name} | ${statusIcon} ${result.status} | ${result.runtimeMs}ms | ${result.memoryKb}KB |`);
  }

  lines.push("", "## Failed Tests", "");

  const failedTests = getFailedTests(aggregated.results);
  if (failedTests.length === 0) {
    lines.push("All tests passed!");
  } else {
    for (const test of failedTests) {
      lines.push(`### ${test.name}`);
      lines.push(`**Input:** \`${test.input}\``);
      lines.push(`**Expected:** \`${test.expectedOutput}\``);
      lines.push(`**Actual:** \`${test.actualOutput}\``);
      if (test.errorMessage) {
        lines.push(`**Error:** ${test.errorMessage}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}

export interface TestRunMetadata {
  problemId: string;
  language: string;
  codeHash: string;
  timestamp: Date;
  durationMs: number;
  environment: {
    os: string;
    runtime: string;
    version: string;
  };
}
