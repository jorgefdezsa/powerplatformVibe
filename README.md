# VibeMadrid — Project Management App

A **Power Apps Code App** for managing clients, projects and tasks, built with React 18, Vite, TypeScript and Fluent UI v9. Runs natively inside Microsoft Power Platform while also supporting full local development with mocked data.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Service Layer](#service-layer)
- [Navigation & Routing](#navigation--routing)
- [Deployment to Power Apps](#deployment-to-power-apps)
- [Roadmap](#roadmap)

---

## Overview

VibeMadrid gives teams a single place to track clients, the projects they own and all the tasks within those projects. The UI is built with **Fluent UI v9** to feel at home in the Microsoft 365 ecosystem. The app is designed from the ground up as a **Power Apps Code App**, meaning it runs inside Power Platform with access to Power Connectors, while also being fully testable locally via mock services.

---

## Features

| Area | Capability |
|---|---|
| **Clients** | Create, view, edit and delete clients |
| **Projects** | Create projects per client, track status (Active / On Hold / Completed) |
| **Tasks** | Full CRUD with hierarchy (parent/child), manual reordering and predecessor dependencies |
| **Gantt View** | Visual timeline with drag-and-drop rescheduling |
| **Grid View** | Editable data grid for detailed task management |
| **Responsive** | Mobile-friendly layout using Fluent UI tokens |

---

## Tech Stack

| Concern | Package / Version |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| UI Library | `@fluentui/react-components` v9, `@fluentui/react-icons` |
| Power Platform SDK | `@pa-client/power-code-sdk` |
| Routing | `react-router-dom` v7 |
| Gantt Chart | `gantt-task-react` |
| Date utilities | `date-fns` v4 |
| IDs | `uuid` v14 |
| Linting | ESLint + `typescript-eslint` |

---

## Architecture

```
Power Apps Runtime
└── PowerProvider  (Power Platform SDK context)
    └── FluentProvider  (Fluent UI theming)
        └── BrowserRouter
            └── AppShell  (top nav + breadcrumb)
                ├── /clients              → ClientListPage
                ├── /clients/:clientId    → ClientDetailPage
                └── /projects/:projectId → ProjectDetailPage
                                              ├── Tab: Grid  (TaskGridTab)
                                              └── Tab: Gantt (GanttTab)
```

### Service Layer

The app uses a **Service Factory** pattern to swap between mock and real implementations at runtime via an environment variable, keeping development independent from live connectors.

```
ServiceFactory
├── IClientService  ←→  MockClientService  |  (future) RealClientService
├── IProjectService ←→  MockProjectService |  (future) RealProjectService
└── ITaskService    ←→  MockTaskService    |  (future) RealTaskService
```

---

## Data Model

### Client

| Field | Type | Notes |
|---|---|---|
| `clientId` | `string` (GUID) | Primary key |
| `name` | `string` | |
| `contactEmail` | `string` | |
| `phone` | `string` | |
| `createdDate` | `Date` | Auto-set on creation |

### Project

| Field | Type | Notes |
|---|---|---|
| `projectId` | `string` (GUID) | Primary key |
| `clientId` | `string` | FK → Client |
| `name` | `string` | |
| `description` | `string` | |
| `startDate` | `Date` | |
| `endDate` | `Date` | |
| `status` | `'Active' \| 'On Hold' \| 'Completed'` | |

### Task

| Field | Type | Notes |
|---|---|---|
| `taskId` | `string` (GUID) | Primary key |
| `projectId` | `string` | FK → Project |
| `parentTaskId` | `string \| null` | Self-referencing FK for hierarchy |
| `name` | `string` | |
| `description` | `string` | |
| `startDate` | `Date` | |
| `endDate` | `Date` | |
| `status` | `'Not Started' \| 'In Progress' \| 'Done'` | |
| `order` | `number` | Manual sort order |
| `predecessorIds` | `string` | Comma-separated TaskIds (denormalized) |
| `assignedTo` | `string` | |

---

## Project Structure

```
VibeMadrid/
├── index.html
├── vite.config.ts
├── tsconfig.app.json
└── src/
    ├── main.tsx              # Entry point — PowerProvider + FluentProvider
    ├── App.tsx               # Router + AppShell
    ├── PowerProvider.tsx     # Power Platform SDK wrapper
    ├── components/
    │   ├── AppShell.tsx          # Top navigation bar + breadcrumb
    │   ├── ClientFormDialog.tsx  # Create/edit client dialog
    │   ├── ConfirmDeleteDialog.tsx
    │   ├── GanttTab.tsx          # Gantt chart view
    │   ├── ProjectFormDialog.tsx # Create/edit project dialog
    │   ├── ProjectListPanel.tsx  # Project list within a client
    │   ├── TaskFormPanel.tsx     # Create/edit task panel
    │   └── TaskGridTab.tsx       # Editable task data grid
    ├── hooks/
    │   ├── useClients.ts
    │   ├── useProjects.ts
    │   └── useTasks.ts
    ├── pages/
    │   ├── ClientListPage.tsx
    │   ├── ClientDetailPage.tsx
    │   └── ProjectDetailPage.tsx
    ├── services/
    │   ├── ServiceFactory.ts
    │   ├── interfaces/
    │   │   ├── IClientService.ts
    │   │   ├── IProjectService.ts
    │   │   └── ITaskService.ts
    │   └── mock/
    │       ├── MockClientService.ts
    │       ├── MockProjectService.ts
    │       └── MockTaskService.ts
    ├── types/
    │   ├── Client.ts
    │   ├── Project.ts
    │   ├── Task.ts
    │   ├── Common.ts
    │   └── index.ts
    └── utils/
        └── formatDate.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- (Optional, for Power Apps deploy) Power Platform CLI (`pac`) with a **First Release** environment

### Install & Run Locally

```bash
cd VibeMadrid
npm install
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000) using mocked data.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_USE_MOCK` | `true` | Set to `false` to enable real Power Platform connectors (requires Phase 7 real services) |

Create a `.env.local` file in the `VibeMadrid/` directory to override defaults:

```env
VITE_USE_MOCK=true
```

---

## Available Scripts

```bash
# Start local dev server (mock data)
npm run dev

# Start dev server AND pac code run (for Power Apps testing)
npm run dev:pac

# Production build
npm run build

# Preview production build locally
npm run preview

# Run ESLint
npm run lint
```

---

## Service Layer

All data access goes through interfaces defined in `src/services/interfaces/`. The active implementation is resolved at startup by `ServiceFactory.ts` based on the `VITE_USE_MOCK` environment variable.

### IClientService

```typescript
getClients(params: PaginationParams): Promise<PagedResult<Client>>;
getClientById(clientId: string): Promise<Client | null>;
createClient(input: ClientCreateInput): Promise<Client>;
updateClient(input: ClientUpdateInput): Promise<Client>;
deleteClient(clientId: string): Promise<void>;
```

Similar interfaces exist for **IProjectService** and **ITaskService**, covering full CRUD, filtering, pagination and task reordering.

---

## Navigation & Routing

| Path | Page | Description |
|---|---|---|
| `/` | → redirect | Redirects to `/clients` |
| `/clients` | `ClientListPage` | Paginated list of all clients |
| `/clients/:clientId` | `ClientDetailPage` | Client details + project list |
| `/projects/:projectId` | `ProjectDetailPage` | Tabbed view: Grid & Gantt |

---

## Deployment to Power Apps

> Requires Power Platform CLI and a First Release Developer environment.

```bash
# 1. Authenticate
pac auth create --environment <your-environment-id>

# 2. Initialize the Code App (first time only)
pac code init --displayName "VibeMadrid" -l "public/vite.svg"

# 3. Build
npm run build

# 4. Push to Power Apps
pac code push
```

For connector wiring (SQL, Office 365, etc.) see the Implementation Plan.

---

## Roadmap

- [x] Phase 1 — Project setup & foundation
- [x] Phase 2 — Type definitions & service interfaces
- [x] Phase 3 — Mock service implementations
- [x] Phase 4 — Client management UI
- [x] Phase 5 — Project management UI
- [x] Phase 6 — Task management (Grid + Gantt)
- [ ] Phase 7 — Real Power Platform connector wiring
- [ ] Phase 8 — Testing & production deployment

---

## License

This project is maintained internally. Contact the repository owner for licensing information.
