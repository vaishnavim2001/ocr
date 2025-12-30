import React, { useState } from 'react';
import { Copy, Check, ChevronDown, ChevronRight } from 'lucide-react';

interface JsonViewerProps {
  data: unknown;
  title?: string;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ data, title }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const syntaxHighlight = (json: string): React.ReactNode => {
    const lines = json.split('\n');
    return lines.map((line, idx) => {
      // Replace JSON syntax with highlighted spans
      const highlightedLine = line
        .replace(/"([^"]+)":/g, '<span class="json-key">"$1"</span>:')
        .replace(/: "([^"]*)"/g, ': <span class="json-string">"$1"</span>')
        .replace(/: (\d+\.?\d*)/g, ': <span class="json-number">$1</span>')
        .replace(/: (true|false)/g, ': <span class="json-boolean">$1</span>')
        .replace(/: (null)/g, ': <span class="json-null">$1</span>');
      
      return (
        <div key={idx} className="leading-relaxed">
          <span className="text-muted-foreground/50 select-none mr-4 inline-block w-8 text-right">
            {idx + 1}
          </span>
          <span dangerouslySetInnerHTML={{ __html: highlightedLine }} />
        </div>
      );
    });
  };

  const formattedJson = JSON.stringify(data, null, 2);
  const lineCount = formattedJson.split('\n').length;

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card">
      <div className="flex items-center justify-between px-4 py-3 bg-secondary/50 border-b border-border">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
          <span className="font-mono">{title || 'JSON Output'}</span>
          <span className="text-muted-foreground font-normal">
            ({lineCount} lines)
          </span>
        </button>
        
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-secondary hover:bg-muted transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-500" />
              <span className="text-green-500">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Copy</span>
            </>
          )}
        </button>
      </div>
      
      {isExpanded && (
        <div className="json-display">
          <code className="block whitespace-pre text-xs">
            {syntaxHighlight(formattedJson)}
          </code>
        </div>
      )}
    </div>
  );
};

export default JsonViewer;
