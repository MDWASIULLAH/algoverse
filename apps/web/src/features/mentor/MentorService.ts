import { MentorMode, MentorContext, MentorResponse, MentorSettings, AIProvider, MentorMessage, MentorResponseMetadata } from "./types";
import { buildSystemPrompt, buildUserPrompt } from "./Prompts";

export interface AIProviderClient {
  complete(messages: { role: string; content: string }[], options: {
    model: string;
    temperature: number;
    maxTokens: number;
    stream?: boolean;
  }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }>;
  streamComplete(messages: { role: string; content: string }[], options: {
    model: string;
    temperature: number;
    maxTokens: number;
    onChunk: (chunk: string) => void;
  }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }>;
}

class OfflineProvider implements AIProviderClient {
  async complete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; stream?: boolean }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const lastMessage = messages[messages.length - 1]?.content || "";
    return this.generateOfflineResponse(lastMessage, options);
  }

  async streamComplete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; onChunk: (chunk: string) => void }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const response = await this.complete(messages, { ...options, stream: true });
    const chunks = this.chunkResponse(response.content);
    for (const chunk of chunks) {
      options.onChunk(chunk);
      await new Promise((r) => setTimeout(r, 30));
    }
    return response;
  }

  private async generateOfflineResponse(prompt: string, options: { model: string; temperature: number; maxTokens: number }): Promise<{ content: string; usage: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 1000));

    const responses: Record<string, string> = {
      "explain-line": `# Line Explanation

This line performs a key operation in the algorithm. Based on the context, it appears to be manipulating a data structure or performing a comparison.

**What it does:** Updates the current state based on the algorithm logic.
**Variables involved:** Check the current variable values in the context panel.
**Potential issues:** Ensure boundary conditions are handled correctly.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "explain-code": `# Code Explanation

The selected code implements a core algorithmic pattern. Here's the breakdown:

**Purpose:** Implements the main logic for the problem.
**Key steps:**
1. Initialize necessary variables
2. Iterate through input data
3. Apply algorithm-specific logic
4. Return or update result

**Complexity:** Depends on the specific implementation - check the complexity analysis mode for details.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "explain-3d-state": `# 3D Visualization State

The visualization shows the current state of the data structure being manipulated.

**Current state:** Nodes/edges highlighted represent the active elements in the algorithm.
**Recent operation:** The last step modified the structure as shown.
**Next step:** The algorithm will proceed to the next logical operation.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "explain-error": `# Error Explanation

**Error type:** Based on the diagnostic, this appears to be a runtime or logic error.

**Common causes:**
1. Index out of bounds
2. Null/undefined reference
3. Incorrect loop condition
4. Type mismatch

**Debugging steps:**
1. Check variable values at the error line
2. Verify loop bounds and conditions
3. Ensure proper initialization

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "suggest-fix": `# Suggested Fix

\`\`\`python
# Example fix - replace with actual fix based on error
def fixed_function(param):
    # Add boundary check
    if not param:
        return default_value
    # Original logic with fix
    return process(param)
\`\`\`

**Explanation:** The fix adds a boundary check to prevent the error.
**Side effects:** Minimal - only affects the error case.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "progressive-hints": `# Progressive Hints

**Hint Level 1 (Conceptual):** Think about what data structure naturally fits this problem's requirements.

**Hint Level 2 (Algorithmic):** Consider the pattern of iterating and maintaining a running state.

**Hint Level 3 (Implementation):** You might need a hash map to track seen elements for O(1) lookup.

**Hint Level 4 (Near-solution):** The key insight is storing complements as you iterate.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "complexity-analysis": `# Complexity Analysis

**Time Complexity:** O(n) - Single pass through the input
**Space Complexity:** O(n) - Hash map storing up to n elements

**Breakdown:**
- Loop runs n times: O(n)
- Hash map operations: O(1) average
- Total: O(n) time, O(n) space

**Optimization:** This is already optimal for this problem class.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "alternative-approaches": `# Alternative Approaches

| Approach | Time | Space | Notes |
|----------|------|-------|-------|
| Hash Map | O(n) | O(n) | Optimal for single pass |
| Two Pointers (sorted) | O(n log n) | O(1) | Requires sorting |
| Brute Force | O(n²) | O(1) | Simple but slow |

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "counterexample": `# Counterexample

**Input:** \`[3, 3]\`, target = 6
**Issue:** If using same element twice, might return [0, 0] instead of [0, 1]
**Fix:** Check if complement exists before adding current element to map.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "practice-questions": `# Practice Questions

1. **Easy:** Find two numbers that sum to target in a sorted array.
2. **Medium:** Find three numbers that sum to target (3Sum).
3. **Hard:** Find four numbers that sum to target (4Sum).
4. **Conceptual:** Why does the hash map approach work in one pass?
5. **Analysis:** What happens with duplicate numbers?

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "edge-cases": `# Edge Cases

1. **Empty array:** Return empty result
2. **Single element:** No valid pair
3. **Duplicate target/2:** e.g., [3,3] target=6
4. **Negative numbers:** Works correctly with hash map
5. **Large numbers:** Check for integer overflow in some languages

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "code-review": `# Code Review

**Strengths:**
- Clear variable names
- Correct algorithm choice
- Handles basic cases

**Improvements:**
1. Add input validation
2. Consider type hints
3. Add docstring/comments
4. Handle edge cases explicitly

**Rating:** 7/10 - Good foundation, needs polish

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "teach-concept": `# Concept: Hash Map for Pair Sum

**Core Idea:** Trade space for time by storing seen elements.

**Analogy:** Like checking a guest list - mark names as you see them, instantly know if their "partner" arrived.

**Invariant:** At step i, map contains all elements from indices 0 to i-1.

**Walkthrough:** For each number, ask "have I seen the complement?" If yes, found pair. If no, remember this number.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "interview-questions": `# Interview Questions

1. **Basic:** Implement two-sum with hash map.
2. **Follow-up:** What if array is sorted? (Two pointers)
3. **Follow-up:** What if you need all pairs? (Store lists in map)
4. **Design:** How would you handle streaming input?
5. **Optimization:** Can you do it in O(1) space? (Only if sorted)

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "translate": `# Code Translation

**To JavaScript:**
\`\`\`javascript
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}
\`\`\`

**Key differences:** Map vs dict, function syntax, type annotations.

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "compare-algorithms": `# Algorithm Comparison

| Algorithm | Time | Space | Stable | In-Place | Best For |
|-----------|------|-------|--------|----------|----------|
| Hash Map | O(n) | O(n) | N/A | No | General case |
| Two Pointers | O(n log n) | O(1) | N/A | Yes | Sorted input |
| Brute Force | O(n²) | O(1) | N/A | Yes | Tiny inputs |

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
      "revision-topics": `# Revision Topics

**Core (Must Know):**
- Hash maps/dictionaries
- Time/space complexity analysis
- Single-pass algorithms

**Related:**
- 3Sum, 4Sum variations
- Sliding window technique
- Prefix sums

**Advanced:**
- Rolling hash / Rabin-Karp
- Bloom filters for approximate membership

**Practice:** Two Sum II, 3Sum, Subarray Sum Equals K

> *Running in offline mode. Connect an AI provider for detailed explanations.*`,
    };

    const mode = this.extractMode(prompt);
    const content = responses[mode] || responses["explain-code"];

    return {
      content,
      usage: { promptTokens: 100, completionTokens: 200, totalTokens: 300 },
      model: options.model,
    };
  }

  private extractMode(prompt: string): string {
    const modeMatch = prompt.match(/Mode:\s*(\w+)/);
    if (modeMatch) return modeMatch[1].toLowerCase().replace(" ", "-");
    for (const mode of Object.keys(responses)) {
      if (prompt.toLowerCase().includes(mode.replace("-", " "))) return mode;
    }
    return "explain-code";
  }

  private chunkResponse(text: string): string[] {
    const words = text.split(" ");
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += 5) {
      chunks.push(words.slice(i, i + 5).join(" ") + " ");
    }
    return chunks;
  }
}

class OpenAIProvider implements AIProviderClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || "https://api.openai.com/v1";
  }

  async complete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; stream?: boolean }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || "",
      usage: data.usage,
      model: data.model,
    };
  }

  async streamComplete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; onChunk: (chunk: string) => void }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    let fullContent = "";
    let usage: any = null;
    let model = options.model;

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices[0]?.delta?.content || "";
            if (content) {
              fullContent += content;
              options.onChunk(content);
            }
            if (parsed.usage) usage = parsed.usage;
            if (parsed.model) model = parsed.model;
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }

    return {
      content: fullContent,
      usage,
      model,
    };
  }
}

class AnthropicProvider implements AIProviderClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || "https://api.anthropic.com/v1";
  }

  async complete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; stream?: boolean }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const systemMessage = messages.find((m) => m.role === "system")?.content || "";
    const userMessages = messages.filter((m) => m.role !== "system");

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: options.model,
        system: systemMessage,
        messages: userMessages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      content: data.content[0]?.text || "",
      usage: data.usage ? { promptTokens: data.usage.input_tokens, completionTokens: data.usage.output_tokens, totalTokens: data.usage.input_tokens + data.usage.output_tokens } : undefined,
      model: data.model,
    };
  }

  async streamComplete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; onChunk: (chunk: string) => void }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const systemMessage = messages.find((m) => m.role === "system")?.content || "";
    const userMessages = messages.filter((m) => m.role !== "system");

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: options.model,
        system: systemMessage,
        messages: userMessages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    let fullContent = "";
    let usage: any = null;
    let model = options.model;

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        if (line.startsWith("event: ")) continue;
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta") {
              const content = parsed.delta?.text || "";
              if (content) {
                fullContent += content;
                options.onChunk(content);
              }
            } else if (parsed.type === "message_delta" && parsed.usage) {
              usage = { promptTokens: parsed.usage.input_tokens, completionTokens: parsed.usage.output_tokens, totalTokens: parsed.usage.input_tokens + parsed.usage.output_tokens };
            } else if (parsed.message?.model) {
              model = parsed.message.model;
            }
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }

    return {
      content: fullContent,
      usage,
      model,
    };
  }
}

class OllamaProvider implements AIProviderClient {
  private baseUrl: string;

  constructor(baseUrl: string = "http://localhost:11434") {
    this.baseUrl = baseUrl;
  }

  async complete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; stream?: boolean }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: options.temperature,
        options: { num_predict: options.maxTokens },
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      content: data.message?.content || "",
      usage: { promptTokens: data.prompt_eval_count || 0, completionTokens: data.eval_count || 0, totalTokens: (data.prompt_eval_count || 0) + (data.eval_count || 0) },
      model: data.model,
    };
  }

  async streamComplete(messages: { role: string; content: string }[], options: { model: string; temperature: number; maxTokens: number; onChunk: (chunk: string) => void }): Promise<{ content: string; usage?: { promptTokens: number; completionTokens: number; totalTokens: number }; model: string }> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: options.model,
        messages,
        temperature: options.temperature,
        options: { num_predict: options.maxTokens },
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    let fullContent = "";
    let usage: any = null;
    let model = options.model;

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          const content = parsed.message?.content || "";
          if (content) {
            fullContent += content;
            options.onChunk(content);
          }
          if (parsed.done && parsed.prompt_eval_count !== undefined) {
            usage = { promptTokens: parsed.prompt_eval_count, completionTokens: parsed.eval_count, totalTokens: parsed.prompt_eval_count + parsed.eval_count };
          }
          if (parsed.model) model = parsed.model;
        } catch (e) {
          // Ignore parse errors
        }
      }
    }

    return {
      content: fullContent,
      usage,
      model,
    };
  }
}

export class MentorService {
  private provider: AIProviderClient | null = null;
  private settings: MentorSettings;

  constructor(settings: MentorSettings) {
    this.settings = settings;
    this.initializeProvider();
  }

  private initializeProvider(): void {
    switch (this.settings.provider) {
      case "openai":
        if (this.settings.apiKey) {
          this.provider = new OpenAIProvider(this.settings.apiKey, this.settings.baseUrl);
        } else {
          this.provider = new OfflineProvider();
        }
        break;
      case "anthropic":
        if (this.settings.apiKey) {
          this.provider = new AnthropicProvider(this.settings.apiKey, this.settings.baseUrl);
        } else {
          this.provider = new OfflineProvider();
        }
        break;
      case "ollama":
        this.provider = new OllamaProvider(this.settings.baseUrl);
        break;
      case "custom":
        if (this.settings.apiKey && this.settings.baseUrl) {
          this.provider = new OpenAIProvider(this.settings.apiKey, this.settings.baseUrl);
        } else {
          this.provider = new OfflineProvider();
        }
        break;
      case "offline":
      default:
        this.provider = new OfflineProvider();
        break;
    }
  }

  updateSettings(settings: Partial<MentorSettings>): void {
    this.settings = { ...this.settings, ...settings };
    this.initializeProvider();
  }

  async getResponse(mode: MentorMode, context: MentorContext, userQuery?: string, conversationHistory: MentorMessage[] = []): Promise<MentorResponse> {
    if (!this.provider) {
      throw new Error("No AI provider configured");
    }

    const systemPrompt = buildSystemPrompt(mode, context, this.settings);
    const userPrompt = buildUserPrompt(mode, context, userQuery);

    const messages: { role: string; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: userPrompt },
    ];

    const startTime = Date.now();
    let response: { content: string; usage?: any; model: string };

    try {
      if (this.settings.streamingEnabled && this.provider.streamComplete) {
        response = await this.provider.streamComplete(messages, {
          model: this.settings.model,
          temperature: this.settings.temperature,
          maxTokens: this.settings.maxTokens,
          onChunk: () => {},
        });
      } else {
        response = await this.provider.complete(messages, {
          model: this.settings.model,
          temperature: this.settings.temperature,
          maxTokens: this.settings.maxTokens,
        });
      }
    } catch (error) {
      console.error("AI Provider error:", error);
      // Fallback to offline
      this.provider = new OfflineProvider();
      response = await this.provider.complete(messages, {
        model: "local-fallback",
        temperature: this.settings.temperature,
        maxTokens: this.settings.maxTokens,
      });
    }

    const latencyMs = Date.now() - startTime;

    return this.parseResponse(mode, response.content, {
      tokensUsed: response.usage?.totalTokens,
      model: response.model,
      provider: this.settings.provider,
      latencyMs,
      cached: false,
      fallback: this.settings.provider === "offline",
    });
  }

  async *streamResponse(mode: MentorMode, context: MentorContext, userQuery?: string, conversationHistory: MentorMessage[] = []): AsyncGenerator<string, MentorResponse, undefined> {
    if (!this.provider || !this.provider.streamComplete) {
      const response = await this.getResponse(mode, context, userQuery, conversationHistory);
      yield response.content;
      return response;
    }

    const systemPrompt = buildSystemPrompt(mode, context, this.settings);
    const userPrompt = buildUserPrompt(mode, context, userQuery);

    const messages: { role: string; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: userPrompt },
    ];

    const startTime = Date.now();
    let fullContent = "";
    let metadata: MentorResponseMetadata = {
      tokensUsed: 0,
      model: this.settings.model,
      provider: this.settings.provider,
      latencyMs: 0,
      cached: false,
      fallback: false,
    };

    try {
      const chunks: string[] = [];
      let done = false;
      let wake: (() => void) | undefined;
      let failure: unknown;
      const pending = this.provider.streamComplete(messages, {
        model: this.settings.model,
        temperature: this.settings.temperature,
        maxTokens: this.settings.maxTokens,
        onChunk: (chunk: string) => { chunks.push(chunk); wake?.(); },
      }).then(value => { done = true; wake?.(); return value; }, error => {
        failure = error; done = true; wake?.(); return undefined;
      });
      while (!done || chunks.length) {
        if (!chunks.length) await new Promise<void>(resolve => { wake = resolve; });
        while (chunks.length) { const chunk = chunks.shift()!; fullContent += chunk; yield chunk; }
      }
      const response = await pending;
      if (failure) throw failure;
      if (!response) throw new Error('Streaming response unavailable');

      metadata = {
        tokensUsed: response.usage?.totalTokens,
        model: response.model,
        provider: this.settings.provider,
        latencyMs: Date.now() - startTime,
        cached: false,
        fallback: false,
      };
    } catch (error) {
      console.error("Streaming error:", error);
      // Fallback
      const fallbackResponse = await this.getResponse(mode, context, userQuery, conversationHistory);
      fullContent = fallbackResponse.content;
      metadata = fallbackResponse.metadata!;
    }

    return this.parseResponse(mode, fullContent, metadata);
  }

  private parseResponse(mode: MentorMode, content: string, metadata: MentorResponseMetadata): MentorResponse {
    const codeBlocks = this.extractCodeBlocks(content);
    const mathExpressions = this.extractMathExpressions(content);
    const actions = this.extractActions(mode, content);
    const followUpQuestions = this.extractFollowUpQuestions(content);
    const relatedConcepts = this.extractRelatedConcepts(content);

    return {
      mode,
      content,
      codeBlocks,
      mathExpressions,
      actions,
      followUpQuestions,
      relatedConcepts,
      confidence: 0.85,
      metadata,
    };
  }

  private extractCodeBlocks(content: string): { language: string; code: string; filename?: string; description?: string }[] {
    const blocks: { language: string; code: string; filename?: string; description?: string }[] = [];
    const regex = /```(\w+)?\n([\s\S]*?)```/g;
    let match;

    while ((match = regex.exec(content)) !== null) {
      blocks.push({
        language: match[1] || "text",
        code: match[2].trim(),
      });
    }

    return blocks;
  }

  private extractMathExpressions(content: string): string[] {
    const expressions: string[] = [];
    const blockRegex = /\$\$([\s\S]*?)\$\$/g;
    const inlineRegex = /\$([^$\n]+)\$/g;

    let match;
    while ((match = blockRegex.exec(content)) !== null) {
      expressions.push(match[1].trim());
    }
    while ((match = inlineRegex.exec(content)) !== null) {
      expressions.push(match[1].trim());
    }

    return expressions;
  }

  private extractActions(mode: MentorMode, content: string): { type: string; label: string; payload?: Record<string, unknown> }[] {
    const actions: { type: string; label: string; payload?: Record<string, unknown> }[] = [];

    if (mode === "suggest-fix" && content.includes("```")) {
      actions.push({ type: "apply-fix", label: "Apply Fix", payload: { code: this.extractCodeBlocks(content)[0]?.code } });
    }

    actions.push({ type: "copy", label: "Copy Response" });
    actions.push({ type: "regenerate", label: "Regenerate" });
    actions.push({ type: "rate", label: "Rate Response" });

    return actions;
  }

  private extractFollowUpQuestions(content: string): string[] {
    const questions: string[] = [];
    const lines = content.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^\d+\.\s*.*\?$/) || trimmed.match(/^[*-]\s*.*\?$/)) {
        questions.push(trimmed.replace(/^[\d.*-]+\s*/, ""));
      }
    }

    return questions.slice(0, 5);
  }

  private extractRelatedConcepts(content: string): string[] {
    const concepts: string[] = [];
    const keywords = [
      "hash map", "hash table", "dictionary", "two pointers", "sliding window",
      "binary search", "dynamic programming", "recursion", "divide and conquer",
      "greedy", "backtracking", "graph", "tree", "heap", "stack", "queue",
      "linked list", "array", "string", "sorting", "searching",
    ];

    const lowerContent = content.toLowerCase();
    for (const keyword of keywords) {
      if (lowerContent.includes(keyword)) {
        concepts.push(keyword);
      }
    }

    return [...new Set(concepts)].slice(0, 10);
  }
}

export function createMentorService(settings: MentorSettings): MentorService {
  return new MentorService(settings);
}

