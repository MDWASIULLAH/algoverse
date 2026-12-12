import { useState, useRef, useEffect } from "react";
import { clsx } from "clsx";
import { Copy, Check, Download, ChevronDown, Terminal } from "lucide-react";
import { Button } from "@components/ui/Button";

interface CodeBlockProps {
  language: string;
  code: string;
  filename?: string;
  description?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  onCopy?: () => void;
  onApply?: () => void;
  editable?: boolean;
}

export function CodeBlock({
  language,
  code,
  filename,
  description,
  showLineNumbers = true,
  highlightLines = [],
  onCopy,
  onApply,
  editable = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onCopy?.();
  };

  const lines = code.split("\n");
  const maxLines = 50;
  const shouldTruncate = lines.length > maxLines && !expanded;

  return (
    <Card className="relative overflow-hidden border-border-primary bg-bg-secondary">
      {(filename || description) && (
        <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border bg-bg-tertiary">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            {filename && (
              <span className="flex items-center gap-1">
                <Terminal className="w-3 h-3" />
                {filename}
              </span>
            )}
            {description && <span className="text-text-tertiary">{description}</span>}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleCopy} title="Copy">
              {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
            </Button>
            {onApply && (
              <Button variant="ghost" size="sm" onClick={onApply} title="Apply Fix">
                Apply
              </Button>
            )}
            {shouldTruncate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpanded(!expanded)}
                title={expanded ? "Collapse" : "Expand"}
              >
                <ChevronDown className={clsx("w-4 h-4 transition-transform", expanded && "rotate-180")} />
              </Button>
            )}
          </div>
        </div>
      )}

      <div className={clsx("font-mono text-xs", "overflow-x-auto")}>
        {editable ? (
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {}}
            className="w-full min-h-[200px] p-3 bg-transparent text-text-primary focus:outline-none resize-y"
            spellCheck={false}
            style={{ lineHeight: "1.6", fontFamily: "inherit", fontSize: "inherit" }}
          />
        ) : (
          <pre className="m-0 p-3">
            <code className={clsx("hljs language-" + language)}>
              {showLineNumbers && (
                <>
                  {lines.slice(0, shouldTruncate ? maxLines : undefined).map((line, i) => (
                    <div
                      key={i}
                      className={clsx(
                        "relative pl-8",
                        highlightLines.includes(i + 1) && "bg-brand-primary/10 border-l-2 border-brand-primary"
                      )}
                    >
                      <span className="absolute left-2 w-6 text-right text-text-tertiary select-none pr-2">
                        {i + 1}
                      </span>
                      {line || <br />}
                    </div>
                  ))}
                  {shouldTruncate && (
                    <div className="text-center py-2 text-text-tertiary border-t border-editor-border">
                      ... {lines.length - maxLines} more lines ...
                    </div>
                  )}
                </>
              )}
              {!showLineNumbers && (
                lines.slice(0, shouldTruncate ? maxLines : undefined).map((line, i) => (
                  <div key={i} className={clsx(highlightLines.includes(i + 1) && "bg-brand-primary/10")}>
                    {line || <br />}
                  </div>
                ))
              )}
            </code>
          </pre>
        )}
      </div>
    </Card>
  );
}