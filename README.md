# HR Workflow Designer

A visual, drag-and-drop HR workflow designer built with React, TypeScript, and React Flow. HR admins can design, configure, and simulate internal workflows like employee onboarding, leave approval, or document verification — all without a backend.

![HR Workflow Designer](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![React Flow](https://img.shields.io/badge/React%20Flow-12-purple) ![Zustand](https://img.shields.io/badge/Zustand-4-orange)

---

## 🚀 How to Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

To build for production:
```bash
npm run build
npm run preview
```

---

## 🏗️ Architecture

### Folder Structure

```
src/
├── api/
│   └── mockApi.ts          # Mock API layer (GET /automations, POST /simulate)
├── components/
│   ├── forms/
│   │   └── NodeForms.tsx   # Dynamic config forms for each node type
│   ├── nodes/
│   │   ├── BaseNode.tsx    # Shared node shell (handles/styling/click)
│   │   └── NodeTypes.tsx   # 5 custom React Flow node components
│   ├── panels/
│   │   ├── ConfigPanel.tsx    # Right-side config panel (appears on node select)
│   │   ├── NodeSidebar.tsx    # Left palette — drag or click to add nodes
│   │   ├── SandboxPanel.tsx   # Bottom simulation panel with step-by-step log
│   │   └── WorkflowCanvas.tsx # React Flow canvas with drag/drop support
│   └── ui/
│       └── Toolbar.tsx     # Top bar: branding, stats, import/export, run
├── hooks/
│   └── useWorkflow.ts      # Custom hooks: useAutomations, useSimulation, useWorkflowIO, useSelectedNode
├── store/
│   └── workflowStore.ts    # Zustand store — single source of truth for all state
├── types/
│   └── index.ts            # TypeScript interfaces for all node data shapes
├── App.tsx                 # Root layout: toolbar + sidebar + canvas + panels
├── main.tsx
└── index.css               # Design system CSS variables + global styles
```

### Key Design Decisions

**State management — Zustand over Redux**
Zustand was chosen for its minimal boilerplate and React-idiomatic API. The entire app state (nodes, edges, selected node, simulation results, UI toggles) lives in one flat store with selector subscriptions per component. This avoids prop-drilling without the ceremony of Context + useReducer or Redux slices.

**Custom hooks as the component/store bridge**
Components never import store actions directly — they go through named hooks (`useSimulation`, `useWorkflowIO`, `useSelectedNode`). This keeps components dumb and testable, and makes the data flow explicit and traceable.

**Extensible node + form architecture**
Adding a new node type requires exactly three changes:
1. Add an interface in `types/index.ts`
2. Add a display component in `NodeTypes.tsx`
3. Add a form component in `NodeForms.tsx` and wire it in `ConfigPanel.tsx`

No other files need to change. The `getDefaultData()` factory in the store and the `NODE_PALETTE` in the sidebar also need one entry each.

**Mock API with real graph algorithms**
The `/simulate` mock isn't a dummy — it runs actual DFS cycle detection and topological BFS traversal over the workflow graph to produce a deterministic, ordered execution log. This mirrors what a real orchestration backend would do.

**Type safety on React Flow nodes**
React Flow's `Node.data` is typed as `Record<string, unknown>`. All domain types extend this interface (`interface StartNodeData extends Record<string, unknown>`) so they are structurally compatible with React Flow while remaining fully typed throughout the rest of the app.

---

## ✅ Features Implemented

### Core Requirements
- [x] **5 custom node types**: Start, Task, Approval, Automated Step, End
- [x] **Drag-and-drop canvas** — drag from sidebar or click to add; reposition freely
- [x] **Connect nodes** with animated edges via React Flow handles
- [x] **Select a node** to open its configuration form in the right panel
- [x] **Delete nodes/edges** with Delete or Backspace key
- [x] **Auto-validation** — enforces: must have a Start node, only one Start node, must have an End node
- [x] **Node config forms** — fully controlled, typed, dynamic for each node type
  - Start: title + metadata key-value pairs
  - Task: title, description, assignee, due date, custom fields (KV)
  - Approval: title, approver role dropdown, auto-approve threshold
  - Automated: title, action picker from mock API, dynamic param fields
  - End: end message, summary flag toggle
- [x] **Mock API layer** — `getAutomations()` and `simulateWorkflow()` with simulated latency
- [x] **Workflow Sandbox panel** — serializes graph, calls simulate, shows step-by-step execution log
- [x] **Cycle detection** — DFS-based, reported as a validation error
- [x] **Disconnected node detection** — reported as warnings

### Bonus Features
- [x] **Export workflow as JSON** — downloads `workflow.json`
- [x] **Import workflow from JSON** — file picker restores full graph
- [x] **MiniMap** — color-coded by node type
- [x] **Zoom controls** — via React Flow's built-in Controls
- [x] **Pre-loaded example workflow** — Employee Onboarding demo on first load

---

## 🔌 Mock API Reference

### `GET /automations`
Returns available automation actions:
```json
[
  { "id": "send_email",      "label": "Send Email",          "params": ["to", "subject"] },
  { "id": "generate_doc",    "label": "Generate Document",   "params": ["template", "recipient"] },
  { "id": "slack_notify",    "label": "Slack Notification",  "params": ["channel", "message"] },
  { "id": "create_ticket",   "label": "Create Jira Ticket",  "params": ["project", "summary"] },
  { "id": "update_hris",     "label": "Update HRIS Record",  "params": ["employeeId", "field"] },
  { "id": "schedule_meeting","label": "Schedule Meeting",    "params": ["attendees", "subject"] },
  { "id": "send_sms",        "label": "Send SMS",            "params": ["phone", "message"] },
  { "id": "generate_badge",  "label": "Generate Access Badge","params": ["employeeId", "level"] }
]
```

### `POST /simulate`
Accepts `{ nodes, edges }` (React Flow graph format).

**Validation checks:**
- Must have exactly one Start node
- Must have at least one End node
- No cycles (DFS)
- Disconnected nodes trigger warnings

**Returns:**
```json
{
  "success": true,
  "steps": [
    {
      "nodeId": "start_0",
      "nodeType": "start",
      "title": "Employee Onboarding",
      "status": "success",
      "message": "Workflow initiated: \"Employee Onboarding\"",
      "timestamp": "10:32:15 AM"
    }
  ],
  "summary": "Workflow executed successfully across 5 steps.",
  "errors": [],
  "warnings": []
}
```

---

## 🛠️ Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | React 18 + Vite | Fast HMR, modern React features |
| Language | TypeScript 5 | Full type safety, better DX |
| Canvas | `@xyflow/react` v12 | Best-in-class workflow canvas |
| State | Zustand | Minimal boilerplate, selector subscriptions |
| Styling | CSS variables + inline styles | Zero runtime overhead, theme-consistent |
| Icons/fonts | DM Sans, DM Mono, Syne | Distinctive, readable, professional |

---

## 📋 What I Would Add With More Time

1. **Undo/Redo** — Zustand has a `temporal` middleware (`zundo`) that wraps the store with time-travel. Would take ~30 mins to wire in.

2. **Visual validation errors on nodes** — Add a `validationErrors: string[]` field to each node and render a red badge when the sandbox finds issues.

3. **Node templates** — Pre-built workflow templates (Onboarding, Leave Approval, Performance Review) as one-click canvas presets.

4. **Backend persistence** — FastAPI + PostgreSQL to save/load workflows by ID with versioning. The store's `exportWorkflow()` already serializes to the right format.

5. **Real-time collaboration** — WebSocket (SSE) integration so multiple HR admins can co-edit a workflow simultaneously.

6. **Auto-layout** — Use Dagre or ELK.js to auto-arrange nodes into a clean top-down DAG when the graph gets large.

7. **Conditional edges** — Edge labels + conditions (e.g., "Approved → next", "Rejected → notify") for branching workflows.

---

## 🧪 Testing Strategy (with more time)

- **Unit tests** (Jest + RTL): form components, mock API functions, store actions
- **Integration tests**: node add → configure → simulate flow
- **E2E tests** (Playwright): full onboarding workflow drag-and-drop scenario

---

## Assumptions Made

- No authentication or backend persistence required (per spec)
- "Auto-approve threshold" on the Approval node is treated as a percentage — if score ≥ threshold, approval is automatic
- The simulate endpoint does a topological traversal (not random) to reflect how a real orchestrator would execute
- Node IDs are generated client-side as `node_{counter}_{timestamp}` for uniqueness within a session
