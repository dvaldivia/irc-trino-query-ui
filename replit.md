# Iceberg Catalog & Trino Query Explorer

## Overview

This is a web-based data exploration tool for browsing Apache Iceberg catalog tables and executing SQL queries via Trino. The application provides a three-panel interface with a catalog browser, SQL editor, and results viewer, designed for technical users who need to explore and query lakehouse data efficiently.

The application follows a utility-focused design approach inspired by modern data tools like Metabase, DataGrip, and Retool, prioritizing information density and workflow efficiency over decorative elements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, built using Vite for fast development and optimized production builds.

**Routing**: Wouter (lightweight client-side routing)
- Single-page application with minimal routing needs
- Simple, declarative routing without the overhead of React Router

**State Management**: 
- React Query (@tanstack/react-query) for server state management
- Local React state (useState, useEffect) for UI state
- Session storage for query history persistence
- No global state management library needed given the straightforward data flow

**UI Component Library**: shadcn/ui (Radix UI primitives + Tailwind CSS)
- Provides accessible, customizable components
- "New York" style variant selected for professional aesthetic
- Tailwind CSS for utility-first styling with custom design tokens
- Typography: Inter for interface, JetBrains Mono for code/data display

**Code Editor**: CodeMirror 6 with SQL language support
- Syntax highlighting for SQL queries
- Provides professional code editing experience
- Integrated via @uiw/react-codemirror

**Layout System**: Resizable panels (react-resizable-panels)
- Three-column desktop layout: catalog browser (sidebar) | SQL editor | results viewer
- Responsive design with tabs for mobile/tablet views
- Users can adjust panel sizes to fit their workflow

### Backend Architecture

**Server Framework**: Express.js with TypeScript
- Lightweight HTTP server for API endpoints
- Middleware for JSON parsing and request logging
- Custom logging with timestamp formatting

**API Design**: RESTful endpoints acting as proxy to external services
- `/api/namespaces` - Fetch available Iceberg namespaces
- `/api/namespaces/:namespace/tables` - List tables in a namespace
- `/api/tables/:namespace/:table/schema` - Get table schema metadata
- `/api/query` - Execute SQL queries via Trino

**Development Setup**: Vite dev server with HMR
- Vite middleware mode for integrated frontend/backend development
- Hot module replacement for fast iteration
- Custom error overlay plugin for development

**Build Process**: 
- Frontend: Vite builds React app to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js`
- Single production artifact with static file serving

### Data Storage Solutions

**Database**: PostgreSQL via Neon serverless driver
- Configured with Drizzle ORM for type-safe database access
- Schema defined in `shared/schema.ts` using Zod for validation
- Currently minimal storage usage (MemStorage implementation suggests local state)
- Database primarily prepared for future persistence needs (user preferences, saved queries, etc.)

**Client-Side Storage**: 
- Session storage for query history (ephemeral, per-tab)
- No persistent local storage currently implemented
- Query history cleared when browser tab closes

**Schema Validation**: Zod schemas for runtime type checking
- Namespace, table, column, and query result validation
- Ensures type safety across client-server boundary

### Authentication and Authorization

**Current State**: No authentication implemented
- Open access to catalog browsing and query execution
- Relies on external service (Iceberg/Trino) access controls
- Future enhancement opportunity for user sessions and permissions

### External Dependencies

**Iceberg REST Catalog API**:
- Base URL: `https://lakekeeper.k1.min.dev/catalog`
- Warehouse ID: `2c63e978-021f-11f0-a550-2fc0daa88360`
- REST API v1 spec for catalog operations
- Provides namespace and table metadata

**Trino Query Engine**:
- URL: `https://trino.min.dev`
- Executes SQL queries against Iceberg tables
- Returns structured query results with column metadata
- Backend proxies requests to avoid CORS issues

**HTTP Client**: Axios for external API requests
- Used in backend to communicate with Iceberg and Trino
- Handles request/response transformation
- Error handling and status code management

**Font Resources**: Google Fonts
- Inter: Interface typography (weights: 400, 500, 600, 700)
- JetBrains Mono: Monospace for code and data (weights: 400, 500, 600)
- Preconnected for performance optimization

**Design System**: Custom Tailwind configuration
- HSL-based color system with CSS variables for theming
- Custom spacing units (2, 4, 6, 8) for consistent layout
- Border radius customization (sm: 3px, md: 6px, lg: 9px)
- Shadow and elevation system for depth hierarchy