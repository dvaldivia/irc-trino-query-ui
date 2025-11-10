import { Info, Loader2, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TableMetadata } from "@shared/schema";

interface TableSchemaViewerProps {
  schema: TableMetadata | null;
  isLoading: boolean;
  tableName: string | null;
}

function formatFieldType(type: any): string {
  if (typeof type === 'string') {
    return type;
  }
  if (typeof type === 'object' && type !== null) {
    if (type.type) {
      return type.type;
    }
    return JSON.stringify(type);
  }
  return String(type);
}

export function TableSchemaViewer({ schema, isLoading, tableName }: TableSchemaViewerProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="px-4 py-2 border-b border-border">
          <h3 className="text-sm font-semibold">Table Schema</h3>
        </div>
        <div className="flex items-center justify-center flex-1" data-testid="loading-schema">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!schema || !tableName) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="px-4 py-2 border-b border-border">
          <h3 className="text-sm font-semibold">Table Schema</h3>
        </div>
        <div className="flex items-center justify-center flex-1" data-testid="empty-schema">
          <div className="text-center max-w-sm px-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-3">
              <Info className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Select a table to view its schema
            </p>
          </div>
        </div>
      </div>
    );
  }

  const fields = schema.schema?.fields || [];

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Table2 className="h-4 w-4" />
          <h3 className="text-sm font-semibold truncate">{tableName}</h3>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {fields.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Columns ({fields.length})
              </h4>
              <div className="border border-border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-semibold">Name</TableHead>
                      <TableHead className="font-semibold">Type</TableHead>
                      <TableHead className="font-semibold w-24">Required</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field) => (
                      <TableRow key={field.id} data-testid={`row-column-${field.name}`}>
                        <TableCell className="font-mono text-sm">{field.name}</TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {formatFieldType(field.type)}
                        </TableCell>
                        <TableCell>
                          {field.required ? (
                            <Badge variant="secondary" className="text-xs">Yes</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">No</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {schema.properties && Object.keys(schema.properties).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Table Properties
              </h4>
              <div className="space-y-2">
                {Object.entries(schema.properties).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-start gap-2 p-2 rounded-md bg-muted/30 border border-border"
                  >
                    <span className="text-xs font-mono font-medium min-w-32">{key}</span>
                    <span className="text-xs font-mono text-muted-foreground break-all">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {schema.location && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Location
              </h4>
              <div className="p-2 rounded-md bg-muted/30 border border-border">
                <p className="text-xs font-mono text-muted-foreground break-all">
                  {schema.location}
                </p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
