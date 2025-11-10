import { z } from "zod";

export const namespaceSchema = z.object({
  namespace: z.array(z.string()),
  properties: z.record(z.string()).optional(),
});

export const tableIdentifierSchema = z.object({
  namespace: z.array(z.string()),
  name: z.string(),
});

export const columnSchema = z.object({
  id: z.number(),
  name: z.string(),
  type: z.string(),
  required: z.boolean().optional(),
  doc: z.string().optional(),
});

export const tableSchemaSchema = z.object({
  type: z.literal("struct"),
  fields: z.array(columnSchema),
});

export const tableMetadataSchema = z.object({
  schema: tableSchemaSchema.optional(),
  "current-schema-id": z.number().optional(),
  schemas: z.array(z.any()).optional(),
  location: z.string().optional(),
  "last-updated-ms": z.number().optional(),
  properties: z.record(z.string()).optional(),
});

export const queryResultColumnSchema = z.object({
  name: z.string(),
  type: z.string(),
});

export const queryResultSchema = z.object({
  columns: z.array(queryResultColumnSchema),
  data: z.array(z.array(z.any())),
  stats: z.object({
    rowCount: z.number(),
    executionTimeMs: z.number().optional(),
    state: z.string().optional(),
  }).optional(),
});

export const queryHistoryEntrySchema = z.object({
  id: z.string(),
  sql: z.string(),
  timestamp: z.number(),
  status: z.enum(["success", "error", "running"]),
  rowCount: z.number().optional(),
  executionTimeMs: z.number().optional(),
  error: z.string().optional(),
});

export type Namespace = z.infer<typeof namespaceSchema>;
export type TableIdentifier = z.infer<typeof tableIdentifierSchema>;
export type Column = z.infer<typeof columnSchema>;
export type TableSchema = z.infer<typeof tableSchemaSchema>;
export type TableMetadata = z.infer<typeof tableMetadataSchema>;
export type QueryResultColumn = z.infer<typeof queryResultColumnSchema>;
export type QueryResult = z.infer<typeof queryResultSchema>;
export type QueryHistoryEntry = z.infer<typeof queryHistoryEntrySchema>;
