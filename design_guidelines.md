# Design Guidelines: Iceberg Catalog & Trino Query Explorer

## Design Approach

**Framework**: Design System Approach with data tool references
**Primary References**: Metabase, DataGrip, Retool (modern data exploration interfaces)
**Rationale**: This is a utility-focused, data-heavy application where efficiency, clarity, and information density are paramount. Users are technical practitioners who need powerful functionality over visual flair.

## Core Design Principles

1. **Information Hierarchy First**: Data and functionality take precedence over decorative elements
2. **Efficient Workflows**: Minimize clicks between catalog browsing, query writing, and result viewing
3. **Readable Data**: Typography and spacing optimized for scanning large datasets
4. **Professional Restraint**: Clean, technical aesthetic appropriate for developer tools

## Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, and 8 (p-2, p-4, m-6, h-8, etc.)
**Consistent Padding**: p-4 for compact components, p-6 for section spacing, p-8 for major containers

### Application Structure

**Three-Column Layout** (Desktop):
- **Left Sidebar** (w-72): Catalog browser with namespace/table hierarchy, collapsible sections
- **Center Panel** (flex-1): SQL query editor with toolbar, takes 50% of remaining space
- **Right Panel** (flex-1): Query results table with pagination controls, schema viewer when table selected

**Responsive Behavior**:
- Tablet: Stack to two-column (sidebar + main), use tabs to switch between editor/results
- Mobile: Single column with bottom navigation tabs

## Typography

**Font Stack**: 
- Interface: Inter or System UI fonts (`font-sans`)
- Code/Data: JetBrains Mono or Fira Code (`font-mono`)

**Hierarchy**:
- Page Title: text-2xl font-semibold
- Section Headers: text-lg font-medium
- Table Headers: text-sm font-semibold uppercase tracking-wide
- Body Text: text-base
- Data Cells: text-sm font-mono
- Labels: text-xs font-medium uppercase tracking-wider

## Component Library

### Catalog Browser
- **Namespace Accordion**: Expandable sections with chevron icons, text-sm font-medium headers
- **Table List Items**: pl-6 indentation, hover state, active selection highlight, show table icon + name
- **Search Input**: Sticky at top of sidebar, p-2 with search icon prefix

### Query Editor
- **Toolbar**: Horizontal button group (Run Query, Format SQL, Clear), h-12 with border-b
- **Code Editor Area**: min-h-64, syntax highlighting for SQL, line numbers in gutter, monospace font
- **Status Bar**: Bottom edge showing query execution time, row count, small text

### Results Display
- **Data Table**: 
  - Sticky header row with resizable columns
  - Alternating row backgrounds for readability
  - Cell padding: px-4 py-2
  - Fixed-width table with horizontal scroll for wide datasets
  - Maximum initial height with vertical scroll
- **Pagination Controls**: Bottom bar with "Showing X-Y of Z results", prev/next buttons
- **Column Type Indicators**: Subtle icons or badges showing data types (STRING, INTEGER, TIMESTAMP)

### Schema Viewer
- **Metadata Cards**: Display when table selected
- **Property List**: Key-value pairs in dl/dt/dd structure
- **Column Definitions**: Table format showing name, type, nullable, description

### Shared Components
- **Buttons**: px-4 py-2, rounded-md, primary actions prominent, secondary actions subtle
- **Empty States**: Centered text with icon, "No tables found" / "Run a query to see results"
- **Loading Indicators**: Spinner for async operations, skeleton screens for table loading
- **Toast Notifications**: Top-right corner for query success/error messages

## Navigation

**Top Header Bar** (h-14):
- App logo/title on left
- Breadcrumb showing current namespace/table (if applicable)
- Query history dropdown button on right
- Settings/preferences icon

**No traditional navigation menu** - this is a single-purpose application

## Data Visualization Principles

- **Monospace for Data**: All query results, schema info, and code use monospace fonts
- **Truncation**: Long text values truncate with ellipsis, expand on hover/click
- **Null Handling**: Display NULL values in italic gray text
- **Number Alignment**: Right-align numeric columns
- **Copy Functionality**: Click-to-copy icons on cells and query text

## Images

**No hero image** - this is a data tool, not a marketing site
**Icons Only**: Use Heroicons for UI elements (folders, tables, play button, copy, etc.)

## Interactions & States

- **Hover**: Subtle background changes on interactive elements
- **Selection**: Clear active state for selected tables in sidebar
- **Focus**: Visible focus rings on keyboard navigation
- **Disabled**: Reduced opacity for unavailable actions
- **Loading**: Pulse animations on data fetching

## Accessibility

- Maintain WCAG AA contrast ratios for all text
- Keyboard shortcuts for common actions (Cmd+Enter to run query)
- Focus management for modal dialogs
- ARIA labels on icon-only buttons
- Resizable panes for user preference