import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CatalogBrowser } from "@/components/catalog-browser";
import { SqlEditor } from "@/components/sql-editor";
import { ResultsTable } from "@/components/results-table";
import { TableSchemaViewer } from "@/components/table-schema-viewer";
import { QueryHistory } from "@/components/query-history";
import { apiRequest } from "@/lib/queryClient";
import type { Namespace, TableMetadata, QueryResult, QueryHistoryEntry } from "@shared/schema";

const QUERY_HISTORY_KEY = "iceberg-query-history";

export default function Home() {
  const [sqlQuery, setSqlQuery] = useState("");
  const [selectedTable, setSelectedTable] = useState<{ namespace: string[]; name: string } | null>(null);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastExecutionTime, setLastExecutionTime] = useState<number>();
  const [queryHistory, setQueryHistory] = useState<QueryHistoryEntry[]>(() => {
    try {
      const stored = sessionStorage.getItem(QUERY_HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(QUERY_HISTORY_KEY, JSON.stringify(queryHistory));
    } catch (error) {
      console.error("Failed to save query history:", error);
    }
  }, [queryHistory]);

  const { data: namespaces, isLoading: isLoadingNamespaces } = useQuery<Namespace[]>({
    queryKey: ["/api/namespaces"],
  });

  const { data: tableSchema, isLoading: isLoadingSchema } = useQuery<TableMetadata>({
    queryKey: selectedTable
      ? [`/api/tables/${selectedTable.namespace.join(".")}/${selectedTable.name}/schema`]
      : ["no-table-selected"],
    enabled: !!selectedTable,
  });

  const handleTableSelect = (namespace: string[], tableName: string) => {
    setSelectedTable({ namespace, name: tableName });
    const fullTableName = `${namespace.join(".")}.${tableName}`;
    setSqlQuery(`SELECT * FROM ${fullTableName} LIMIT 100;`);
  };

  const handleExecuteQuery = async () => {
    if (!sqlQuery.trim()) return;

    const queryId = crypto.randomUUID();
    const startTime = Date.now();

    const newHistoryEntry: QueryHistoryEntry = {
      id: queryId,
      sql: sqlQuery,
      timestamp: startTime,
      status: "running",
    };

    setQueryHistory((prev) => [newHistoryEntry, ...prev]);
    setIsExecuting(true);
    setQueryError(null);

    try {
      const response = await apiRequest("POST", "/api/query", { sql: sqlQuery });
      const result: QueryResult = await response.json();
      const executionTime = Date.now() - startTime;

      setQueryResult(result);
      setLastExecutionTime(executionTime);
      setQueryError(null);

      setQueryHistory((prev) =>
        prev.map((entry) =>
          entry.id === queryId
            ? {
                ...entry,
                status: "success" as const,
                rowCount: result?.data?.length || 0,
                executionTimeMs: executionTime,
              }
            : entry
        )
      );
    } catch (error: any) {
      const errorMessage = error.message || "Failed to execute query";
      setQueryError(errorMessage);
      setQueryResult(null);

      setQueryHistory((prev) =>
        prev.map((entry) =>
          entry.id === queryId
            ? {
                ...entry,
                status: "error" as const,
                error: errorMessage,
                executionTimeMs: Date.now() - startTime,
              }
            : entry
        )
      );
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary text-primary-foreground">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M12 2v20M2 12h20" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold">Iceberg Catalog Explorer</h1>
            <p className="text-xs text-muted-foreground">Browse tables and query with Trino</p>
          </div>
        </div>
      </header>

      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={22} minSize={15} maxSize={35}>
          <CatalogBrowser
            namespaces={namespaces}
            isLoadingNamespaces={isLoadingNamespaces}
            onTableSelect={handleTableSelect}
            selectedTable={selectedTable}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={53} minSize={30}>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={40} minSize={20}>
              <SqlEditor
                value={sqlQuery}
                onChange={setSqlQuery}
                onExecute={handleExecuteQuery}
                isExecuting={isExecuting}
                lastExecutionTime={lastExecutionTime}
              />
            </ResizablePanel>

            <ResizableHandle withHandle />

            <ResizablePanel defaultSize={60} minSize={30}>
              <ResultsTable result={queryResult} isLoading={isExecuting} error={queryError} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={25} minSize={15} maxSize={35}>
          <Tabs defaultValue="schema" className="h-full flex flex-col">
            <div className="px-4 pt-2 border-b border-border bg-background">
              <TabsList className="w-full">
                <TabsTrigger value="schema" className="flex-1" data-testid="tab-schema">
                  Schema
                </TabsTrigger>
                <TabsTrigger value="history" className="flex-1" data-testid="tab-history">
                  History
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="schema" className="flex-1 m-0">
              <TableSchemaViewer
                schema={tableSchema || null}
                isLoading={isLoadingSchema}
                tableName={selectedTable?.name || null}
              />
            </TabsContent>
            <TabsContent value="history" className="flex-1 m-0">
              <QueryHistory history={queryHistory} onSelectQuery={setSqlQuery} />
            </TabsContent>
          </Tabs>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
