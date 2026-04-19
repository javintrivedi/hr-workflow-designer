import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type { WorkflowNodeData, AutomationAction, SimulationResult } from '../types';

interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  automations: AutomationAction[];
  simulationResult: SimulationResult | null;
  isSimulating: boolean;
  showSandbox: boolean;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: string, position?: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  selectNode: (nodeId: string | null) => void;
  setAutomations: (automations: AutomationAction[]) => void;
  setSimulationResult: (result: SimulationResult | null) => void;
  setIsSimulating: (v: boolean) => void;
  setShowSandbox: (v: boolean) => void;
  exportWorkflow: () => string;
  importWorkflow: (json: string) => void;
  clearWorkflow: () => void;
}

let nodeCounter = 0;
const generateId = () => `node_${++nodeCounter}_${Date.now()}`;

function getDefaultData(type: string): WorkflowNodeData {
  switch (type) {
    case 'start':
      return { type: 'start', title: 'Start', metadata: [] };
    case 'task':
      return { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] };
    case 'approval':
      return { type: 'approval', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 };
    case 'automated':
      return { type: 'automated', title: 'Automated Step', actionId: '', actionParams: {} };
    case 'end':
      return { type: 'end', endMessage: 'Workflow Complete', summaryFlag: false };
    default:
      return { type: 'task', title: 'Node', description: '', assignee: '', dueDate: '', customFields: [] };
  }
}

const initialNodes: Node[] = [
  {
    id: 'start_0',
    type: 'start',
    position: { x: 300, y: 80 },
    data: { type: 'start', title: 'Employee Onboarding', metadata: [{ key: 'department', value: 'Engineering' }] },
  },
  {
    id: 'task_0',
    type: 'task',
    position: { x: 280, y: 230 },
    data: { type: 'task', title: 'Collect Documents', description: 'Gather ID proof, address proof, and education certificates', assignee: 'HR Coordinator', dueDate: '2025-01-15', customFields: [] },
  },
  {
    id: 'approval_0',
    type: 'approval',
    position: { x: 280, y: 400 },
    data: { type: 'approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 80 },
  },
  {
    id: 'automated_0',
    type: 'automated',
    position: { x: 280, y: 570 },
    data: { type: 'automated', title: 'Send Welcome Email', actionId: 'send_email', actionParams: { to: 'new-hire@company.com', subject: 'Welcome to the Team!' } },
  },
  {
    id: 'end_0',
    type: 'end',
    position: { x: 300, y: 730 },
    data: { type: 'end', endMessage: 'Onboarding complete! Employee is ready to start.', summaryFlag: true },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1', source: 'start_0', target: 'task_0', animated: true },
  { id: 'e2', source: 'task_0', target: 'approval_0', animated: true },
  { id: 'e3', source: 'approval_0', target: 'automated_0', animated: true },
  { id: 'e4', source: 'automated_0', target: 'end_0', animated: true },
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: null,
  automations: [],
  simulationResult: null,
  isSimulating: false,
  showSandbox: false,

  onNodesChange: (changes) =>
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) })),

  onEdgesChange: (changes) =>
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) })),

  onConnect: (connection) =>
    set((state) => ({
      edges: addEdge({ ...connection, animated: true }, state.edges),
    })),

  addNode: (type, position) => {
    const id = generateId();
    const newNode: Node = {
      id,
      type,
      position: position || { x: 200 + Math.random() * 200, y: 200 + Math.random() * 200 },
      data: getDefaultData(type),
    };
    set((state) => ({ nodes: [...state.nodes, newNode], selectedNodeId: id }));
  },

  updateNodeData: (nodeId, data) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
    })),

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  setAutomations: (automations) => set({ automations }),

  setSimulationResult: (result) => set({ simulationResult: result }),

  setIsSimulating: (v) => set({ isSimulating: v }),

  setShowSandbox: (v) => set({ showSandbox: v }),

  exportWorkflow: () => {
    const { nodes, edges } = get();
    return JSON.stringify({ nodes, edges }, null, 2);
  },

  importWorkflow: (json) => {
    try {
      const { nodes, edges } = JSON.parse(json);
      set({ nodes, edges, selectedNodeId: null });
    } catch {
      alert('Invalid workflow JSON');
    }
  },

  clearWorkflow: () =>
    set({ nodes: [], edges: [], selectedNodeId: null, simulationResult: null }),
}));
