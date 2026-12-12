import { TestCase, ProblemSpec } from "./TestEngine";

export interface GeneratorOptions {
  minSize: number;
  maxSize: number;
  seed?: number;
  edgeCases?: boolean;
  customGenerators?: Record<string, () => any>;
}

export class TestCaseGenerator {
  private options: GeneratorOptions;
  private rng: () => number;

  constructor(options: GeneratorOptions = { minSize: 1, maxSize: 100 }) {
    this.options = options;
    this.rng = this.createRNG(options.seed);
  }

  private createRNG(seed?: number): () => number {
    let state = seed ?? Date.now();
    return () => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(this.rng() * (max - min + 1)) + min;
  }

  private randomElement<T>(array: T[]): T {
    return array[this.randomInt(0, array.length - 1)];
  }

  generateArrayTestCases(count: number, generator: (size: number) => number[]): TestCase[] {
    const cases: TestCase[] = [];

    for (let i = 0; i < count; i++) {
      const size = this.randomInt(this.options.minSize, this.options.maxSize);
      const arr = generator(size);
      const input = JSON.stringify(arr);
      const expectedOutput = this.computeExpected(arr);

      cases.push({
        id: `gen-${Date.now()}-${i}`,
        name: `Generated ${i + 1}`,
        input,
        expectedOutput: JSON.stringify(expectedOutput),
        isHidden: i >= count * 0.7,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      });
    }

    return cases;
  }

  generateTwoSumCases(count: number): TestCase[] {
    const cases: TestCase[] = [];

    for (let i = 0; i < count; i++) {
      const size = this.randomInt(2, Math.min(20, this.options.maxSize));
      const arr = Array.from({ length: size }, () => this.randomInt(-100, 100));
      const idx1 = this.randomInt(0, size - 1);
      let idx2 = this.randomInt(0, size - 1);
      while (idx2 === idx1) idx2 = this.randomInt(0, size - 1);

      const target = arr[idx1] + arr[idx2];
      const input = `nums = ${JSON.stringify(arr)}, target = ${target}`;
      const expectedOutput = JSON.stringify([Math.min(idx1, idx2), Math.max(idx1, idx2)]);

      cases.push({
        id: `twosum-${Date.now()}-${i}`,
        name: `Two Sum ${i + 1}`,
        input,
        expectedOutput,
        isHidden: i >= count * 0.7,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      });
    }

    if (this.options.edgeCases) {
      cases.push(...this.generateTwoSumEdgeCases());
    }

    return cases;
  }

  private generateTwoSumEdgeCases(): TestCase[] {
    return [
      {
        id: "twosum-edge-duplicates",
        name: "Edge: Duplicate Values",
        input: "nums = [3, 3], target = 6",
        expectedOutput: "[0, 1]",
        isHidden: true,
        weight: 2,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "twosum-edge-negative",
        name: "Edge: Negative Numbers",
        input: "nums = [-1, -2, -3, -4], target = -5",
        expectedOutput: "[0, 3]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "twosum-edge-large",
        name: "Edge: Large Numbers",
        input: "nums = [1000000000, 1000000000], target = 2000000000",
        expectedOutput: "[0, 1]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
    ];
  }

  generateBinarySearchCases(count: number): TestCase[] {
    const cases: TestCase[] = [];

    for (let i = 0; i < count; i++) {
      const size = this.randomInt(1, Math.min(50, this.options.maxSize));
      const arr = Array.from({ length: size }, (_, i) => i * 2);
      const hasTarget = this.rng() > 0.3;
      let target: number;

      if (hasTarget) {
        target = this.randomElement(arr);
      } else {
        target = this.randomInt(0, size * 4);
        while (arr.includes(target)) target = this.randomInt(0, size * 4);
      }

      const expectedIdx = arr.indexOf(target);
      const input = `arr = ${JSON.stringify(arr)}, target = ${target}`;
      const expectedOutput = expectedIdx >= 0 ? String(expectedIdx) : "-1";

      cases.push({
        id: `binsearch-${Date.now()}-${i}`,
        name: `Binary Search ${i + 1}`,
        input,
        expectedOutput,
        isHidden: i >= count * 0.7,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      });
    }

    if (this.options.edgeCases) {
      cases.push(...this.generateBinarySearchEdgeCases());
    }

    return cases;
  }

  private generateBinarySearchEdgeCases(): TestCase[] {
    return [
      {
        id: "binsearch-edge-empty",
        name: "Edge: Empty Array",
        input: "arr = [], target = 5",
        expectedOutput: "-1",
        isHidden: true,
        weight: 2,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "binsearch-edge-single",
        name: "Edge: Single Element",
        input: "arr = [42], target = 42",
        expectedOutput: "0",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "binsearch-edge-not-found",
        name: "Edge: Not Found",
        input: "arr = [1, 3, 5], target = 2",
        expectedOutput: "-1",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
    ];
  }

  generateSortingCases(count: number): TestCase[] {
    const cases: TestCase[] = [];

    for (let i = 0; i < count; i++) {
      const size = this.randomInt(0, Math.min(30, this.options.maxSize));
      const arr = Array.from({ length: size }, () => this.randomInt(-100, 100));
      const input = JSON.stringify(arr);
      const expectedOutput = JSON.stringify([...arr].sort((a, b) => a - b));

      cases.push({
        id: `sort-${Date.now()}-${i}`,
        name: `Sort ${i + 1}`,
        input,
        expectedOutput,
        isHidden: i >= count * 0.7,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      });
    }

    if (this.options.edgeCases) {
      cases.push(...this.generateSortingEdgeCases());
    }

    return cases;
  }

  private generateSortingEdgeCases(): TestCase[] {
    return [
      {
        id: "sort-edge-empty",
        name: "Edge: Empty Array",
        input: "[]",
        expectedOutput: "[]",
        isHidden: true,
        weight: 2,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "sort-edge-single",
        name: "Edge: Single Element",
        input: "[42]",
        expectedOutput: "[42]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "sort-edge-duplicates",
        name: "Edge: All Duplicates",
        input: "[5, 5, 5, 5]",
        expectedOutput: "[5, 5, 5, 5]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "sort-edge-reverse",
        name: "Edge: Reverse Sorted",
        input: "[5, 4, 3, 2, 1]",
        expectedOutput: "[1, 2, 3, 4, 5]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
      {
        id: "sort-edge-already-sorted",
        name: "Edge: Already Sorted",
        input: "[1, 2, 3, 4, 5]",
        expectedOutput: "[1, 2, 3, 4, 5]",
        isHidden: true,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      },
    ];
  }

  generateStringCases(count: number, validChars: string = "abcdefghijklmnopqrstuvwxyz"): TestCase[] {
    const cases: TestCase[] = [];

    for (let i = 0; i < count; i++) {
      const length = this.randomInt(1, Math.min(20, this.options.maxSize));
      let str = "";
      for (let j = 0; j < length; j++) {
        str += this.randomElement(validChars.split(""));
      }
      const input = JSON.stringify(str);
      const expectedOutput = this.computeStringExpected(str);

      cases.push({
        id: `str-${Date.now()}-${i}`,
        name: `String ${i + 1}`,
        input,
        expectedOutput,
        isHidden: i >= count * 0.7,
        weight: 1,
        timeoutMs: 1000,
        memoryLimitKb: 65536,
      });
    }

    return cases;
  }

  computeExpected(arr: number[]): any {
    return arr.reduce((sum, n) => sum + n, 0);
  }

  computeStringExpected(str: string): string {
    return JSON.stringify(str.length);
  }

  static fromProblemSpec(spec: ProblemSpec, count: number = 20): TestCase[] {
    const generator = new TestCaseGenerator({ minSize: 1, maxSize: 100, edgeCases: true });

    switch (spec.id) {
      case "two-sum":
        return generator.generateTwoSumCases(count);
      case "binary-search":
        return generator.generateBinarySearchCases(count);
      case "sorting":
        return generator.generateSortingCases(count);
      default:
        return generator.generateArrayTestCases(count, (size) => Array.from({ length: size }, () => Math.floor(Math.random() * 100)));
    }
  }
}

export function createTestCaseGenerator(options?: GeneratorOptions): TestCaseGenerator {
  return new TestCaseGenerator(options);
}
