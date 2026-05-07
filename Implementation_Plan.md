# Implementation Plan: Project Management App

## Overview

A Power Apps Code App built with React 18 + Vite + TypeScript + Fluent UI v9, supporting full client/project/task management with a Gantt chart and data grid view.

---

## Data Model

### Clients
| Field | Type | Notes |
|---|---|---|
| ClientId | string (GUID) | PK |
| Name | string | |
| ContactEmail | string | |
| Phone | string | |
| CreatedDate | Date | |

### Projects
| Field | Type | Notes |
|---|---|---|
| ProjectId | string (GUID) | PK |
| ClientId | string (FK) | |
| Name | string | |
| Description | string | |
| StartDate | Date | |
| EndDate | Date | |
| Status | enum | Active / On Hold / Completed |

### Tasks
| Field | Type | Notes |
|---|---|---|
| TaskId | string (GUID) | PK |
| ProjectId | string (FK) | |
| ParentTaskId | string \| null | Self-referencing FK for hierarchy |
| Name | string | |
| Description | string | |
| StartDate | Date | |
| EndDate | Date | |
| Status | enum | Not Started / In Progress / Done |
| Order | number | For manual reordering |
| PredecessorIds | string | Comma-separated TaskIds (denormalized) |
| AssignedTo | string | |

---

## App Structure & Navigation

```
/ (App Shell + Navigation)
├── /clients                       → Client List
│   └── /clients/:clientId         → Client Detail + Project List
│       └── /projects/:projectId   → Project Detail
│           ├── [Tab: Grid]        → Task Data Grid
│           └── [Tab: Gantt]       → Gantt Chart
```

---

## Tech Stack

| Concern | Package |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| UI Library | `@fluentui/react-components`, `@fluentui/react-icons` |
| Power Platform | `@pa-client/power-code-sdk` |
| Routing | `react-router-dom` v6 |
| Gantt Chart | `gantt-task-react` |
| Date utilities | `date-fns` |

---

## Phases

---

### Phase 1 — Project Setup & Foundation

**Goal:** Working skeleton app running locally on port 3000.

**Tasks:**
1. Scaffold `npm create vite@latest VibeMadrid -- --template react-ts`
2. Downgrade React to v18 (required for Fluent UI v9)
3. Configure `vite.config.ts`:
   - `base: "./"`, `port: 3000`
   - `@` path alias
4. Set `verbatimModuleSyntax: false` in `tsconfig.app.json`
5. Install Power Platform SDK
6. Install Fluent UI v9 (`@fluentui/react-components`, `@fluentui/react-icons`)
7. Install remaining deps: `react-router-dom`, `gantt-task-react`, `date-fns`, `@types/node`
8. Update `package.json` dev script: `"start pac code run && vite"`
9. Create `src/PowerProvider.tsx`
10. Update `src/main.tsx` with `<PowerProvider>` and `<FluentProvider theme={webLightTheme}>`
11. Create app shell with top navigation bar (app title + breadcrumb area)
12. Set up React Router with stub routes for all pages
13. Confirm `npm run dev` works without errors

**Deliverable:** App loads at `localhost:3000` with navigation shell.

---

### Phase 2 — Data Layer & Mock Services

**Goal:** Strongly-typed service layer with realistic mock data, ready to swap for real connectors later.

**Tasks:**
1. Define TypeScript interfaces in `src/types/`:
   - `Client.ts`, `Project.ts`, `Task.ts`
   - Status enums
   - Pagination/filter param types
2. Define service interfaces in `src/services/interfaces/`:
   - `IClientService.ts` — CRUD + list with pagination
   - `IProjectService.ts` — CRUD + list by clientId
   - `ITaskService.ts` — CRUD + list by projectId + reorder + hierarchy ops
3. Create mock implementations in `src/services/mock/`:
   - `MockClientService.ts` — 5 sample clients
   - `MockProjectService.ts` — 2–3 projects per client
   - `MockTaskService.ts` — 5–8 tasks per project with parent-child hierarchy, predecessor IDs, and order values
4. Create `src/services/ServiceFactory.ts` — singleton factory, toggled by `VITE_USE_MOCK=true` env var
5. Create `src/hooks/` folder with `useClients.ts`, `useProjects.ts`, `useTasks.ts` custom hooks wrapping service calls

**Deliverable:** All mock data accessible via hooks, no UI yet.

---

### Phase 3 — Client Management

**Goal:** Full CRUD for clients with responsive layout.

**Tasks:**
1. `ClientListPage.tsx` — DataGrid with columns: Name, Email, Phone, Created Date, Actions
   - Loading skeleton (Skeleton component)
   - Empty state
   - Mobile card fallback (cards below 640px breakpoint)
2. `ClientFormDialog.tsx` — Create/Edit in a Fluent UI `Dialog` with form fields + validation
3. Delete confirmation using Fluent UI `Dialog`
4. "View Projects" action navigates to `/clients/:clientId`

**Deliverable:** Clients can be listed, created, edited, deleted.

---

### Phase 4 — Project Management

**Goal:** Full CRUD for projects, scoped to a client.

**Tasks:**
1. `ClientDetailPage.tsx` — Shows client info + `ProjectListPanel`
2. `ProjectListPanel.tsx` — DataGrid with columns: Name, Status, Start Date, End Date, Actions
   - Loading skeleton + empty state
   - Mobile card fallback
3. `ProjectFormDialog.tsx` — Create/Edit with fields: Name, Description, Start Date, End Date, Status
4. Delete confirmation
5. "Open Project" action navigates to `/projects/:projectId`

**Deliverable:** Projects can be managed per client.

---

### Phase 5 — Task Management (Grid View)

**Goal:** Full task CRUD with hierarchy, predecessors, and reordering in a data grid.

**Tasks:**
1. `ProjectDetailPage.tsx` — Tab bar with "Grid" and "Gantt" tabs
2. `TaskGridTab.tsx` — Fluent UI DataGrid with columns:
   - Drag handle (reorder)
   - Indent indicator (hierarchy level, up to 3 levels)
   - Name, Status, Start Date, End Date, AssignedTo, Predecessors (display as task names)
   - Actions: Edit, Add subtask, Delete
   - Loading skeleton + empty state
   - Mobile card fallback
3. `TaskFormPanel.tsx` — Fluent UI `DrawerPanel` (side panel) with:
   - Name, Description, Start Date, End Date, Status, AssignedTo
   - Parent Task dropdown (tasks in same project, excluding self and descendants)
   - Predecessors multi-select (tasks in same project, excluding self)
   - PredecessorIds stored as comma-separated string
4. Reordering: up/down buttons in row actions (updates `Order` field)
5. Hierarchy display: indent rows visually by nesting level
6. Delete: prevent delete if task has subtasks (show warning); cascades otherwise

**Deliverable:** Tasks can be fully managed with hierarchy and dependencies visible in the grid.

---

### Phase 6 — Gantt Chart View

**Goal:** Visual timeline with drag-and-drop rescheduling and dependency arrows.

**Tasks:**
1. `GanttTab.tsx` — wraps `gantt-task-react` `<Gantt>` component
2. Map `Task[]` to `gantt-task-react` `Task[]` format (id, name, start, end, type, dependencies, progress)
3. Map `PredecessorIds` (comma-separated) → `dependencies` array for the Gantt component
4. Handle `onDateChange` callback → update task `StartDate`/`EndDate` via service + refresh state
5. Handle `onProgressChange` callback (optional stretch goal)
6. Toolbar above chart: zoom in/out (`ViewMode`), collapse all / expand all
7. Ensure Gantt container is scrollable on mobile

**Deliverable:** Gantt chart renders tasks with dependencies; drag updates task dates.

---

### Phase 7 — Power Apps Integration

**Goal:** App configured and initialized as a Power Apps Code App pointing at real SQL data sources.

**Tasks:**
1. Confirm First Release Power Platform environment is available
2. Run `pac code init --displayName "Project Management" -l "src/assets/react.svg"`
3. Run `pac connection list` to identify SQL connection ID
4. Add SQL data source: `pac code add-data-source -a "shared_sql" -c <connectionId> -d "<server>,<database>"`
5. Add stored procedures for each entity (to be confirmed with DB admin):
   - Clients: `sp_GetClients`, `sp_CreateClient`, `sp_UpdateClient`, `sp_DeleteClient`
   - Projects: `sp_GetProjects`, `sp_CreateProject`, `sp_UpdateProject`, `sp_DeleteProject`
   - Tasks: `sp_GetTasks`, `sp_CreateTask`, `sp_UpdateTask`, `sp_DeleteTask`, `sp_ReorderTasks`
6. Implement `src/services/real/` equivalents using the Power SDK generated classes
7. Switch `ServiceFactory.ts` to use real services (set `VITE_USE_MOCK=false`)
8. Test all CRUD flows end-to-end inside Power Apps player

**Deliverable:** App running in Power Apps with live SQL data.

---

### Phase 8 — Testing & Deployment

**Goal:** Production build deployed to Power Apps.

**Tasks:**
1. Run `npm run build` — fix any TypeScript / build errors
2. Test responsive layouts at 375px, 768px, 1280px
3. Verify accessibility: keyboard navigation, ARIA labels, contrast ratios
4. Run `pac code push`
5. Smoke test in Power Apps: all CRUD flows, Gantt drag, mobile view

**Deliverable:** App live in Power Apps.

---

## Open Questions (to confirm before Phase 7)

1. **SQL Server / Database** — connection string / server name?
2. **Stored procedure names** — existing or new? If new, who creates them?
3. **Authentication** — does the app need to show the logged-in user's name (Office 365 connector)?
4. **Permissions** — which users/roles should have access to the app?
5. **Gantt library licensing** — `gantt-task-react` is MIT-licensed; confirm this is acceptable.
