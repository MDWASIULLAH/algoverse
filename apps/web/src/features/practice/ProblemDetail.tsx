import { useState, useCallback, useRef, useEffect } from "react";
import { clsx } from "clsx";
import { 
  Copy, 
  Play, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Database, 
  Lightbulb, 
  BookOpen,
  ChevronDown,
  ChevronUp,
  Terminal,
  Zap,
  Flag,
  Code,
  Link2,
  ExternalLink
} from "lucide-react";
import { Problem, TestResult, SubmissionStatus } from "./types";
import { useSubmission, usePracticeActions } from "./hooks/useProblems";
import { TestCaseRunner } from "./TestCaseRunner";
import { SubmissionHistory } from "./SubmissionHistory";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@components/ui/Tabs";
import { MonacoEditor } from "@editor/MonacoEditor";
import { MarkdownRenderer } from "../mentor/MarkdownRenderer";
import { CodeBlock } from "../mentor/CodeBlock";

interface ProblemDetailProps {
  problem: Problem;
  className?: string;
  onSubmit?: (code: string, language: string) => void;
  onRun?: (code: string, language: string, customInput?: string) => void;
}

const LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
];

const STATUS_COLORS: Record<SubmissionStatus, string> = {
  pending: "text-text-tertiary",
  running: "text-brand-primary",
  accepted: "text-success",
  "wrong-answer": "text-error",
  "compile-error": "text-error",
  "runtime-error": "text-error",
  "time-limit-exceeded": "text-warning",
  "memory-limit-exceeded": "text-warning",
  "output-limit-exceeded": "text-warning",
  "internal-error": "text-error",
};

const STATUS_ICONS: Record<SubmissionStatus, any> = {
  pending: Clock,
  running: Zap,
  accepted: CheckCircle,
  "wrong-answer": XCircle,
  "compile-error": AlertCircle,
  "runtime-error": AlertCircle,
  "time-limit-exceeded": Clock,
  "memory-limit-exceeded": Database,
  "output-limit-exceeded": Database,
  "internal-error": AlertCircle,
};

export function ProblemDetail({ problem, className, onSubmit, onRun }: ProblemDetailProps) {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(problem.starterCode.python || "");
  const [customInput, setCustomInput] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "editor" | "results" | "hints" | "editorial" | "submissions">("description");
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const [activeHintLevel, setActiveHintLevel] = useState(0);
  const editorRef = useRef<any>(null);

  const { runCode, submitCode, isSubmitting, testResults, currentSubmission } = useSubmission();
  const { setShowEditorial, setActiveHintLevel: setStoreHintLevel, unlockHint } = usePracticeActions();

  useEffect(() => {
    setCode(problem.starterCode[language] || problem.starterCode.python || "");
  }, [problem, language]);

  const handleRun = useCallback(async () => {
    const results = await runCode(code, language, problem.id, showCustomInput ? customInput : undefined);
    setActiveTab("results");
  }, [runCode, code, language, problem.id, showCustomInput, customInput]);

  const handleSubmit = useCallback(async () => {
    try {
      await submitCode(code, language, problem.id);
      setActiveTab("results");
    } catch (err) {
      console.error("Submission failed:", err);
    }
  }, [submitCode, code, language, problem.id]);

  const getLanguageStarterCode = (lang: string) => problem.starterCode[lang] || problem.starterCode.python || "";

  const formatRuntime = (ms: number) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
  const formatMemory = (kb: number) => kb < 1024 ? `${kb}KB` : `${(kb / 1024).toFixed(1)}MB`;

  const renderDescription = () => (
    <div className="space-y-6 p-4 overflow-y-auto">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <MarkdownRenderer content={problem.description} />
      </div>

      <Card className="border-border-primary bg-bg-secondary">
        <h4 className="px-4 py-3 border-b border-editor-border font-medium text-text-primary">Constraints</h4>
        <div className="p-4 font-mono text-sm whitespace-pre-wrap text-text-secondary">
          {problem.constraints}
        </div>
      </Card>

      <Card className="border-border-primary bg-bg-secondary">
        <h4 className="px-4 py-3 border-b border-editor-border font-medium text-text-primary">Examples</h4>
        <div className="p-4 space-y-4">
          {problem.examples.map((example, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-text-secondary">Example {i + 1}</span>
                {example.explanation && <span className="text-xs text-text-tertiary">{example.explanation}</span>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-xs text-text-tertiary">Input</span>
                  <CodeBlock language="text" code={example.input} showLineNumbers={false} />
                </div>
                <div>
                  <span className="text-xs text-text-tertiary">Output</span>
                  <CodeBlock language="text" code={example.output} showLineNumbers={false} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {problem.editorial && (
        <Card className="border-border-primary bg-bg-secondary">
          <h4 className="px-4 py-3 border-b border-editor-border font-medium text-text-primary">Editorial Preview</h4>
          <div className="p-4 space-y-4">
            <div>
              <span className="text-xs text-text-tertiary">Time Complexity</span>
              <CodeBlock language="text" code={problem.editorial.complexity.time} showLineNumbers={false} />
            </div>
            <div>
              <span className="text-xs text-text-tertiary">Space Complexity</span>
              <CodeBlock language="text" code={problem.editorial.complexity.space} showLineNumbers={false} />
            </div>
            <Button variant="outline" size="sm" onClick={() => { setShowEditorial(true); setActiveTab("editorial"); }}>
              <BookOpen className="w-4 h-4 mr-1" />
              Read Full Editorial
            </Button>
          </div>
        </Card>
      )}

      {problem.relatedProblems.length > 0 && (
        <Card className="border-border-primary bg-bg-secondary">
          <h4 className="px-4 py-3 border-b border-editor-border font-medium text-text-primary">Related Problems</h4>
          <div className="p-4 flex flex-wrap gap-2">
            {problem.relatedProblems.map((slug) => (
              <Button key={slug} variant="ghost" size="sm" onClick={() => {}}>
                {slug}
              </Button>
            ))}
          </div>
        </Card>
      )}

      {problem.relatedLabs.length > 0 && (
        <Card className="border-border-primary bg-bg-secondary">
          <h4 className="px-4 py-3 border-b border-editor-border font-medium text-text-primary">Related 3D Labs</h4>
          <div className="p-4 flex flex-wrap gap-2">
            {problem.relatedLabs.map((lab) => (
              <Button key={lab} variant="ghost" size="sm" onClick={() => {}}>
                <ExternalLink className="w-3 h-3 mr-1" />
                {lab}
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );

  const renderEditor = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center justify-between px-3 border-b border-editor-border bg-bg-secondary">
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => {
              const newLang = e.target.value;
              setLanguage(newLang);
              setCode(getLanguageStarterCode(newLang));
            }}
            className="text-sm bg-transparent text-text-primary focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCustomInput(!showCustomInput)}
            className={clsx(showCustomInput && "bg-brand-primary/10 border-brand-primary/30")}
          >
            <Terminal className="w-4 h-4 mr-1" />
            Custom Input
          </Button>
          <Button variant="primary" size="sm" onClick={handleRun} disabled={isSubmitting}>
            <Play className="w-4 h-4 mr-1" />
            Run
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={isSubmitting} className="ml-1">
            <Flag className="w-4 h-4 mr-1" />
            Submit
          </Button>
        </div>
      </div>

      {showCustomInput && (
        <div className="p-3 border-b border-editor-border bg-bg-secondary">
          <label className="block text-xs text-text-secondary mb-1">Custom Input</label>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Enter custom test input..."
            className="w-full min-h-[80px] p-2 text-sm font-mono bg-bg-primary border border-editor-border rounded text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </div>
      )}

      <div className="flex-1 relative">
        <MonacoEditor
          ref={editorRef}
          value={code}
          language={language}
          theme="vs-dark"
          fontSize={14}
          onChange={setCode}
          minimap={{ enabled: false }}
          lineNumbers="on"
          automaticLayout={true}
        />
      </div>
    </div>
  );

  const renderResults = () => (
    <div className="flex h-full flex-col">
      <TestCaseRunner
        problem={problem}
        code={code}
        language={language}
        onRun={handleRun}
        onSubmit={handleSubmit}
        isRunning={isSubmitting}
        testResults={testResults}
      />
    </div>
  );

  const renderHints = () => (
    <div className="p-4 space-y-4 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-text-primary">Progressive Hints</h3>
        <span className="text-xs text-text-tertiary">
          {Object.keys(showHints).filter((k) => showHints[Number(k)]).length} / {problem.hints.length} unlocked
        </span>
      </div>
      {problem.hints.map((hint, i) => {
        const isUnlocked = showHints[i] || hint.unlocked || i <= activeHintLevel;
        return (
          <Card key={i} className={clsx(
            "border-border-primary bg-bg-secondary",
            isUnlocked ? "" : "opacity-60"
          )}>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-text-primary">Hint {i + 1}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowHints((prev) => ({ ...prev, [i]: !prev[i] }));
                    if (!isUnlocked) {
                      unlockHint(i + 1);
                      setStoreHintLevel(i + 1);
                      setActiveHintLevel(i + 1);
                    }
                  }}
                >
                  {isUnlocked ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <>
                      <Lightbulb className="w-4 h-4 mr-1" />
                      Unlock
                    </>
                  )}
                </Button>
              </div>
              {isUnlocked && (
                <div className="prose prose-sm dark:prose-invert max-w-none text-text-secondary">
                  <MarkdownRenderer content={hint.content} />
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );

  const renderEditorial = () => {
    if (!problem.editorial) return (
      <div className="flex h-full items-center justify-center text-text-tertiary">
        <p>No editorial available for this problem.</p>
      </div>
    );

    return (
      <div className="p-4 space-y-6 overflow-y-auto">
        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Editorial</h3>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <MarkdownRenderer content={problem.editorial.explanation} />
            </div>
          </div>
        </Card>

        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4">
            <h4 className="font-medium text-text-primary mb-3">Complexity</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-text-tertiary">Time</span>
                <CodeBlock language="text" code={problem.editorial.complexity.time} showLineNumbers={false} />
              </div>
              <div>
                <span className="text-xs text-text-tertiary">Space</span>
                <CodeBlock language="text" code={problem.editorial.complexity.space} showLineNumbers={false} />
              </div>
            </div>
          </div>
        </Card>

        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4">
            <h4 className="font-medium text-text-primary mb-3">Approach</h4>
            <ol className="space-y-2 list-decimal list-inside text-text-secondary">
              {problem.editorial.approach.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </Card>

        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4">
            <h4 className="font-medium text-text-primary mb-3">Reference Implementation</h4>
            {Object.entries(problem.editorial.referenceCode).map(([lang, refCode]) => (
              <div key={lang} className="mb-4">
                <span className="text-xs text-text-tertiary capitalize">{lang}</span>
                <CodeBlock language={lang} code={refCode} />
              </div>
            ))}
          </div>
        </Card>

        {problem.editorial.videoUrl && (
          <Card className="border-border-primary bg-bg-secondary">
            <div className="p-4">
              <a href={problem.editorial.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-brand-primary hover:underline">
                <ExternalLink className="w-4 h-4" />
                Watch Video Explanation
              </a>
            </div>
          </Card>
        )}
      </div>
    );
  };

  const renderSubmissions = () => (
    <SubmissionHistory 
      submissions={[]} 
      onSubmissionSelect={() => {}} 
    />
  );

  const tabs = [
    { id: "description", label: "Description", icon: Code },
    { id: "editor", label: "Editor", icon: Terminal },
    { id: "results", label: "Results", icon: CheckCircle },
    { id: "hints", label: "Hints", icon: Lightbulb },
    { id: "editorial", label: "Editorial", icon: BookOpen },
    { id: "submissions", label: "Submissions", icon: Clock },
  ];

  return (
    <div className={clsx("flex h-full flex-col", className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="h-10 border-b border-editor-border bg-bg-secondary px-2">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="px-3 py-1.5 text-xs">
              <tab.icon className="w-3 h-3 mr-1" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="description" className="flex-1 overflow-hidden">
          {renderDescription()}
        </TabsContent>
        <TabsContent value="editor" className="flex-1 overflow-hidden">
          {renderEditor()}
        </TabsContent>
        <TabsContent value="results" className="flex-1 overflow-hidden">
          {renderResults()}
        </TabsContent>
        <TabsContent value="hints" className="flex-1 overflow-hidden">
          {renderHints()}
        </TabsContent>
        <TabsContent value="editorial" className="flex-1 overflow-hidden">
          {renderEditorial()}
        </TabsContent>
        <TabsContent value="submissions" className="flex-1 overflow-hidden">
          {renderSubmissions()}
        </TabsContent>
      </Tabs>
    </div>
  );
}