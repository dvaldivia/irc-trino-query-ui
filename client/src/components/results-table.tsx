import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Database } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { QueryResult } from "@shared/schema";

interface ResultsTableProps {
  result: QueryResult | null;
  isLoading: boolean;
  error: string | null;
}

const PAGE_SIZE = 50;

export function ResultsTable({ result, isLoading, error }: ResultsTableProps) {
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setCurrentPage(0);
  }, [result]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-background" data-testid="loading-results">
        <div className="animate-pulse space-y-4 w-full max-w-2xl px-8">
          <div className="h-8 bg-muted rounded"></div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted/60 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-background px-8" data-testid="error-results">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
            <Database className="h-8 w-8 text-destructive" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Query Failed</h3>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full bg-background" data-testid="empty-results">
        <div className="text-center max-w-md px-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Database className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Results</h3>
          <p className="text-sm text-muted-foreground">
            Execute a query to see results here
          </p>
        </div>
      </div>
    );
  }

  const totalRows = result.data?.length || 0;
  const totalPages = Math.ceil(totalRows / PAGE_SIZE);
  const startIndex = currentPage * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalRows);
  const pageData = result.data?.slice(startIndex, endIndex) || [];

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Query Results</h3>
          <Badge variant="secondary" data-testid="badge-row-count">
            {totalRows.toLocaleString()} row{totalRows !== 1 ? "s" : ""}
          </Badge>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {startIndex + 1}-{endIndex} of {totalRows}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage >= totalPages - 1}
                data-testid="button-next-page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          <div className="border border-border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  {(result.columns || []).map((col, idx) => (
                    <TableHead key={idx} className="font-semibold bg-muted/50">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-xs">{col.name}</span>
                        <span className="text-xs font-normal text-muted-foreground">{col.type}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageData.map((row, rowIdx) => (
                  <TableRow key={rowIdx} data-testid={`row-result-${rowIdx}`}>
                    {row.map((cell, cellIdx) => {
                      const isNumeric = typeof cell === "number";
                      return (
                        <TableCell
                          key={cellIdx}
                          className={`font-mono text-xs ${isNumeric ? "text-right" : ""}`}
                        >
                          {cell === null || cell === undefined ? (
                            <span className="italic text-muted-foreground">NULL</span>
                          ) : typeof cell === "object" ? (
                            <span className="text-muted-foreground">{JSON.stringify(cell)}</span>
                          ) : (
                            String(cell)
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
