import { Clock, CheckCircle2, XCircle, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import type { QueryHistoryEntry } from "@shared/schema";

interface QueryHistoryProps {
  history: QueryHistoryEntry[];
  onSelectQuery: (sql: string) => void;
}

export function QueryHistory({ history, onSelectQuery }: QueryHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="px-4 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Query History</h3>
          </div>
        </div>
        <div className="flex items-center justify-center flex-1" data-testid="empty-history">
          <div className="text-center max-w-sm px-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-3">
              <History className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your query history will appear here
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Query History</h3>
          <Badge variant="secondary">{history.length}</Badge>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {history.map((entry) => (
            <Button
              key={entry.id}
              variant="ghost"
              className="w-full h-auto p-3 justify-start hover-elevate"
              onClick={() => onSelectQuery(entry.sql)}
              data-testid={`button-history-${entry.id}`}
            >
              <div className="flex flex-col items-start gap-2 w-full">
                <div className="flex items-center gap-2 w-full">
                  {entry.status === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                  ) : entry.status === "error" ? (
                    <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                  ) : (
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground animate-spin" />
                  )}
                  <span className="text-xs text-muted-foreground">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                  {entry.executionTimeMs !== undefined && (
                    <Badge variant="secondary" className="ml-auto text-xs">
                      {entry.executionTimeMs}ms
                    </Badge>
                  )}
                </div>
                <code className="text-xs font-mono text-left line-clamp-2 w-full text-foreground/80">
                  {entry.sql}
                </code>
                {entry.error && (
                  <p className="text-xs text-destructive line-clamp-1 w-full">{entry.error}</p>
                )}
                {entry.rowCount !== undefined && (
                  <span className="text-xs text-muted-foreground">
                    {entry.rowCount} row{entry.rowCount !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
