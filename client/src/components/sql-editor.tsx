import { Play, RotateCcw, Clock, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CodeMirror from "@uiw/react-codemirror";
import { sql } from "@codemirror/lang-sql";

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onExecute: () => void;
  isExecuting: boolean;
  lastExecutionTime?: number;
}

export function SqlEditor({
  value,
  onChange,
  onExecute,
  isExecuting,
  lastExecutionTime,
}: SqlEditorProps) {
  const handleFormat = () => {
    const formatted = value
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ",\n  ")
      .replace(/\bFROM\b/gi, "\nFROM")
      .replace(/\bWHERE\b/gi, "\nWHERE")
      .replace(/\bGROUP BY\b/gi, "\nGROUP BY")
      .replace(/\bORDER BY\b/gi, "\nORDER BY")
      .replace(/\bLIMIT\b/gi, "\nLIMIT")
      .replace(/\bJOIN\b/gi, "\n  JOIN")
      .replace(/\bLEFT JOIN\b/gi, "\n  LEFT JOIN")
      .replace(/\bRIGHT JOIN\b/gi, "\n  RIGHT JOIN")
      .replace(/\bINNER JOIN\b/gi, "\n  INNER JOIN")
      .trim();
    onChange(formatted);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">SQL Query Editor</h3>
          {lastExecutionTime !== undefined && (
            <Badge variant="secondary" className="gap-1">
              <Clock className="h-3 w-3" />
              {lastExecutionTime}ms
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFormat}
            disabled={!value || isExecuting}
            data-testid="button-format-query"
          >
            <Code2 className="h-4 w-4" />
            Format
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            disabled={!value || isExecuting}
            data-testid="button-clear-query"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Button
            onClick={onExecute}
            disabled={!value.trim() || isExecuting}
            size="sm"
            data-testid="button-execute-query"
          >
            <Play className="h-4 w-4" />
            {isExecuting ? "Running..." : "Run Query"}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <CodeMirror
          value={value}
          onChange={onChange}
          extensions={[sql()]}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            highlightActiveLine: true,
            foldGutter: true,
            dropCursor: true,
            allowMultipleSelections: true,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            rectangularSelection: true,
            highlightSelectionMatches: true,
            searchKeymap: true,
          }}
          placeholder="-- Write your SQL query here
-- Press Cmd/Ctrl + Enter to execute

SELECT * FROM your_table LIMIT 100;"
          className="h-full font-mono text-sm"
          style={{ height: "100%", fontSize: "14px" }}
          data-testid="codemirror-sql-editor"
        />
      </div>

      <div className="px-4 py-2 border-t border-border bg-muted/30">
        <p className="text-xs text-muted-foreground">
          Tip: Use <kbd className="px-1.5 py-0.5 bg-background border border-border rounded text-xs">⌘/Ctrl + Enter</kbd> to execute query
        </p>
      </div>
    </div>
  );
}
