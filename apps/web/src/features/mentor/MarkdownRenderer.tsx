import { useMemo } from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const escapeHtml = (text: string): string => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

const renderInlineCode = (text: string): string => {
  return text.replace(/`([^`]+)`/g, "<code class=\"inline-code px-1 py-0.5 bg-bg-tertiary rounded text-brand-primary text-sm font-mono\">$1</code>");
};

const renderBold = (text: string): string => {
  return text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
};

const renderItalic = (text: string): string => {
  return text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
};

const renderHeaders = (text: string): string => {
  return text
    .replace(/^### (.*$)/gm, "<h3 class=\"text-lg font-semibold text-text-primary mt-4 mb-2\">$1</h3>")
    .replace(/^## (.*$)/gm, "<h2 class=\"text-xl font-bold text-text-primary mt-6 mb-3\">$1</h2>")
    .replace(/^# (.*$)/gm, "<h1 class=\"text-2xl font-bold text-text-primary mt-8 mb-4\">$1</h1>");
};

const renderLists = (text: string): string => {
  let result = text;
  result = result.replace(/^\- (.*$)/gm, "<li class=\"ml-4 mb-1\">$1</li>");
  result = result.replace(/^\d+\. (.*$)/gm, "<li class=\"ml-4 mb-1\">$1</li>");
  result = result.replace(/(<li class="ml-4 mb-1">.*<\/li>\n?)+/g, (match) => `<ul class="list-disc list-inside space-y-1 my-2">${match}</ul>`);
  return result;
};

const renderCodeBlocks = (text: string): string => {
  return text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    const language = lang || "text";
    return `<pre class="bg-bg-tertiary rounded-lg p-4 overflow-x-auto my-3"><code class="language-${language} hljs">${escapeHtml(code.trim())}</code></pre>`;
  });
};

const renderMath = (text: string): string => {
  let result = text;
  result = result.replace(/\$\$([\s\S]*?)\$\$/g, "<div class=\"math-block my-3\">$$$1$$</div>");
  result = result.replace(/\$([^$\n]+)\$/g, "<span class=\"math-inline\">$1</span>");
  return result;
};

const renderLinks = (text: string): string => {
  return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "<a href=\"$2\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-brand-primary hover:underline\">$1</a>");
};

const renderBlockquotes = (text: string): string => {
  return text.replace(/^> (.*$)/gm, "<blockquote class=\"border-l-4 border-brand-primary pl-4 italic text-text-secondary my-2\">$1</blockquote>");
};

const renderHorizontalRule = (text: string): string => {
  return text.replace(/^---$/gm, "<hr class=\"my-4 border-editor-border\" />");
};

const renderParagraphs = (text: string): string => {
  const lines = text.split("\n");
  const result: string[] = [];
  let inParagraph = false;
  let paragraphContent = "";

  for (const line of lines) {
    if (line.trim() === "") {
      if (inParagraph) {
        result.push(`<p class="my-2">${paragraphContent.trim()}</p>`);
        paragraphContent = "";
        inParagraph = false;
      }
      result.push("");
    } else if (line.startsWith("<h") || line.startsWith("<ul") || line.startsWith("<ol") || line.startsWith("<pre") || line.startsWith("<blockquote") || line.startsWith("<hr") || line.startsWith("<div class=\"math")) {
      if (inParagraph) {
        result.push(`<p class="my-2">${paragraphContent.trim()}</p>`);
        paragraphContent = "";
        inParagraph = false;
      }
      result.push(line);
    } else {
      if (!inParagraph) {
        inParagraph = true;
      }
      paragraphContent += (paragraphContent ? " " : "") + line;
    }
  }

  if (inParagraph) {
    result.push(`<p class="my-2">${paragraphContent.trim()}</p>`);
  }

  return result.join("\n");
};

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const html = useMemo(() => {
    if (!content) return "";

    let result = content;
    result = renderMath(result);
    result = renderCodeBlocks(result);
    result = renderHeaders(result);
    result = renderBold(result);
    result = renderItalic(result);
    result = renderLinks(result);
    result = renderBlockquotes(result);
    result = renderHorizontalRule(result);
    result = renderLists(result);
    result = renderInlineCode(result);
    result = renderParagraphs(result);

    return result;
  }, [content]);

  return <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

