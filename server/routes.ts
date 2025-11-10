import type { Express } from "express";
import { createServer, type Server } from "http";
import axios from "axios";

const ICEBERG_CATALOG_BASE = "https://lakekeeper.k1.min.dev/catalog";
const WAREHOUSE_ID = "2c63e978-021f-11f0-a550-2fc0daa88360";
const ICEBERG_CATALOG_URL = `${ICEBERG_CATALOG_BASE}/v1/${WAREHOUSE_ID}`;
const TRINO_URL = "https://trino.min.dev";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/namespaces", async (req, res) => {
    try {
      const response = await axios.get(`${ICEBERG_CATALOG_URL}/namespaces`, {
        headers: {
          "Accept": "application/json",
        },
      });

      const namespaces = response.data.namespaces || [];
      const formattedNamespaces = namespaces.map((ns: string[]) => ({
        namespace: ns,
        properties: {},
      }));

      res.json(formattedNamespaces);
    } catch (error: any) {
      console.error("Failed to fetch namespaces:", error.message);
      res.status(error.response?.status || 500).json({
        error: error.response?.data?.message || "Failed to fetch namespaces from Iceberg catalog",
      });
    }
  });

  app.get("/api/namespaces/:namespace/tables", async (req, res) => {
    try {
      const namespace = req.params.namespace;
      const response = await axios.get(
        `${ICEBERG_CATALOG_URL}/namespaces/${namespace}/tables`,
        {
          headers: {
            "Accept": "application/json",
          },
        }
      );

      const identifiers = response.data.identifiers || [];
      const tableNames = identifiers.map((id: { namespace: string[]; name: string }) => id.name);

      res.json({ tables: tableNames });
    } catch (error: any) {
      console.error("Failed to fetch tables:", error.message);
      res.status(error.response?.status || 500).json({
        error: error.response?.data?.message || "Failed to fetch tables from namespace",
      });
    }
  });

  app.get("/api/tables/:namespace/:table/schema", async (req, res) => {
    try {
      const { namespace, table } = req.params;
      const response = await axios.get(
        `${ICEBERG_CATALOG_URL}/namespaces/${namespace}/tables/${table}`,
        {
          headers: {
            "Accept": "application/json",
          },
        }
      );

      const metadata = response.data.metadata || response.data;
      
      const currentSchemaId = metadata["current-schema-id"];
      let tableSchema = metadata.schema;

      if (!tableSchema && metadata.schemas && currentSchemaId !== undefined) {
        tableSchema = metadata.schemas.find(
          (s: any) => s["schema-id"] === currentSchemaId
        );
      }

      res.json({
        schema: tableSchema,
        "current-schema-id": currentSchemaId,
        schemas: metadata.schemas,
        location: metadata.location,
        "last-updated-ms": metadata["last-updated-ms"],
        properties: metadata.properties,
      });
    } catch (error: any) {
      console.error("Failed to fetch table schema:", error.message);
      res.status(error.response?.status || 500).json({
        error: error.response?.data?.message || "Failed to fetch table schema",
      });
    }
  });

  app.post("/api/query", async (req, res) => {
    try {
      const { sql } = req.body;

      if (!sql || typeof sql !== "string") {
        return res.status(400).json({ error: "SQL query is required" });
      }

      const cleanedSql = sql.trim().replace(/;+$/, "");

      const statementResponse = await axios.post(
        `${TRINO_URL}/v1/statement`,
        cleanedSql,
        {
          headers: {
            "Content-Type": "text/plain",
            "X-Trino-User": "iceberg-explorer",
            "X-Trino-Catalog": "iceberg",
            "X-Trino-Schema": "default",
          },
        }
      );

      let queryData = statementResponse.data;
      let nextUri = queryData.nextUri;

      while (nextUri && !queryData.data) {
        const nextResponse = await axios.get(nextUri, {
          headers: {
            "X-Trino-User": "iceberg-explorer",
          },
        });
        queryData = nextResponse.data;
        nextUri = queryData.nextUri;

        if (queryData.error) {
          throw new Error(queryData.error.message || "Query execution failed");
        }

        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      const columns = (queryData.columns || []).map((col: any) => ({
        name: col.name,
        type: col.type,
      }));

      const data = queryData.data || [];

      res.json({
        columns,
        data,
        stats: {
          rowCount: data.length,
          executionTimeMs: queryData.stats?.elapsedTimeMillis,
          state: queryData.stats?.state,
        },
      });
    } catch (error: any) {
      console.error("Failed to execute query:", error.message);
      res.status(error.response?.status || 500).json({
        error: error.response?.data?.message || error.message || "Failed to execute query",
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
