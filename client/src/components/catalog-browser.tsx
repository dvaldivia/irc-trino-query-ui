import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Database, Table2, Loader2, FolderOpen, Folder, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import type { Namespace } from "@shared/schema";

interface CatalogBrowserProps {
  namespaces: Namespace[] | undefined;
  isLoadingNamespaces: boolean;
  onTableSelect: (namespace: string[], tableName: string) => void;
  selectedTable: { namespace: string[]; name: string } | null;
}

export function CatalogBrowser({
  namespaces,
  isLoadingNamespaces,
  onTableSelect,
  selectedTable,
}: CatalogBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedNamespaces, setExpandedNamespaces] = useState<Set<string>>(new Set());

  const toggleNamespace = (namespaceKey: string) => {
    setExpandedNamespaces((prev) => {
      const next = new Set(prev);
      if (next.has(namespaceKey)) {
        next.delete(namespaceKey);
      } else {
        next.add(namespaceKey);
      }
      return next;
    });
  };

  const filteredNamespaces = namespaces?.filter((ns) => {
    const namespaceName = ns.namespace.join(".");
    return namespaceName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2 mb-3">
          <Database className="h-5 w-5 text-sidebar-foreground" />
          <h2 className="text-lg font-semibold text-sidebar-foreground">Catalog</h2>
        </div>
        <Input
          placeholder="Search tables..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-9 bg-sidebar-accent/50 border-sidebar-border"
          data-testid="input-search-catalog"
        />
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {isLoadingNamespaces ? (
            <div className="flex items-center justify-center py-8" data-testid="loading-namespaces">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredNamespaces && filteredNamespaces.length > 0 ? (
            <div className="space-y-1">
              {filteredNamespaces.map((ns) => {
                const namespaceKey = ns.namespace.join(".");
                const isExpanded = expandedNamespaces.has(namespaceKey);
                
                return (
                  <NamespaceItem
                    key={namespaceKey}
                    namespace={ns}
                    isExpanded={isExpanded}
                    onToggle={() => toggleNamespace(namespaceKey)}
                    onTableSelect={onTableSelect}
                    selectedTable={selectedTable}
                  />
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm" data-testid="empty-catalog">
              {searchQuery ? "No tables found" : "No namespaces available"}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

interface NamespaceItemProps {
  namespace: Namespace;
  isExpanded: boolean;
  onToggle: () => void;
  onTableSelect: (namespace: string[], tableName: string) => void;
  selectedTable: { namespace: string[]; name: string } | null;
}

function NamespaceItem({
  namespace,
  isExpanded,
  onToggle,
  onTableSelect,
  selectedTable,
}: NamespaceItemProps) {
  const namespaceKey = namespace.namespace.join(".");

  const { data: tablesData, isLoading: isLoadingTables, error: tablesError } = useQuery<{ tables: string[] }>({
    queryKey: [`/api/namespaces/${namespaceKey}/tables`],
    enabled: isExpanded,
  });

  const tables = tablesData?.tables || [];

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 h-9 px-2 hover-elevate"
          data-testid={`button-toggle-namespace-${namespaceKey}`}
        >
          <ChevronRight
            className={cn(
              "h-4 w-4 shrink-0 transition-transform",
              isExpanded && "rotate-90"
            )}
            data-testid={`icon-chevron-${namespaceKey}`}
          />
          {isExpanded ? (
            <FolderOpen className="h-4 w-4 text-sidebar-primary" data-testid={`icon-folder-open-${namespaceKey}`} />
          ) : (
            <Folder className="h-4 w-4 text-muted-foreground" data-testid={`icon-folder-${namespaceKey}`} />
          )}
          <span className="text-sm font-medium truncate" data-testid={`text-namespace-${namespaceKey}`}>
            {namespaceKey}
          </span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-6">
        {isLoadingTables ? (
          <div className="flex items-center gap-2 py-2 px-2 text-sm text-muted-foreground" data-testid={`loading-tables-${namespaceKey}`}>
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Loading tables...</span>
          </div>
        ) : tablesError ? (
          <div className="flex items-center gap-2 py-2 px-2 text-sm text-destructive" data-testid={`error-tables-${namespaceKey}`}>
            <AlertCircle className="h-3 w-3" />
            <span>Failed to load tables</span>
          </div>
        ) : tables.length > 0 ? (
          <div className="space-y-1 py-1">
            {tables.map((tableName) => {
              const isSelected =
                selectedTable?.name === tableName &&
                selectedTable?.namespace.join(".") === namespaceKey;

              return (
                <Button
                  key={tableName}
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-2 h-8 px-2 hover-elevate",
                    isSelected && "bg-sidebar-accent"
                  )}
                  onClick={() => onTableSelect(namespace.namespace, tableName)}
                  data-testid={`button-select-table-${namespaceKey}.${tableName}`}
                >
                  <Table2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm truncate" data-testid={`text-table-${namespaceKey}.${tableName}`}>
                    {tableName}
                  </span>
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="py-2 px-2 text-xs text-muted-foreground" data-testid={`empty-tables-${namespaceKey}`}>
            No tables
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
