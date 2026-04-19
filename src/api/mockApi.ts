import type { AutomationAction, SimulationResult, SimulationStep } from '../types';
import type { Node, Edge } from '@xyflow/react';

// Simulated network delay
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// GET /automations
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return [
    { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
    { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
    { id: 'slack_notify', label: 'Slack Notification', params: ['channel', 'message'] },
    { id: 'create_ticket', label: 'Create Jira Ticket', params: ['project', 'summary'] },
    { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field'] },
    { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'subject'] },
    { id: 'send_sms', label: 'Send SMS', params: ['phone', 'message'] },
    { id: 'generate_badge', label: 'Generate Access Badge', params: ['employeeId', 'level'] },
  ];
}

// POST /simulate
export async function simulateWorkflow(
  nodes: Node[],
  edges: Edge[]
): Promise<SimulationResult> {
  await delay(800);

  const errors: string[] = [];
  const warnings: string[] = [];
  const steps: SimulationStep[] = [];

  // Validation
  const startNodes = nodes.filter((n) => n.type === 'start');
  const endNodes = nodes.filter((n) => n.type === 'end');

  if (startNodes.length === 0) errors.push('Workflow must have a Start node.');
  if (startNodes.length > 1) errors.push('Workflow can only have one Start node.');
  if (endNodes.length === 0) errors.push('Workflow must have an End node.');

  // Check for disconnected nodes
  const connectedNodeIds = new Set<string>();
  edges.forEach((e) => {
    connectedNodeIds.add(e.source);
    connectedNodeIds.add(e.target);
  });

  nodes.forEach((n) => {
    if (n.type !== 'start' && n.type !== 'end' && !connectedNodeIds.has(n.id)) {
      warnings.push(`Node "${(n.data as { title?: string }).title || n.id}" has no connections.`);
    }
  });

  // Cycle detection using DFS
  const adjList: Record<string, string[]> = {};
  nodes.forEach((n) => (adjList[n.id] = []));
  edges.forEach((e) => adjList[e.source]?.push(e.target));

  const visited = new Set<string>();
  const stack = new Set<string>();
  let hasCycle = false;

  function dfs(nodeId: string) {
    if (stack.has(nodeId)) { hasCycle = true; return; }
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    stack.add(nodeId);
    for (const neighbor of adjList[nodeId] || []) dfs(neighbor);
    stack.delete(nodeId);
  }

  nodes.forEach((n) => dfs(n.id));
  if (hasCycle) errors.push('Workflow contains a cycle — please remove circular connections.');

  if (errors.length > 0) {
    return { success: false, steps: [], summary: 'Simulation failed due to validation errors.', errors, warnings };
  }

  // Topological BFS traversal for simulation
  const inDegree: Record<string, number> = {};
  nodes.forEach((n) => (inDegree[n.id] = 0));
  edges.forEach((e) => (inDegree[e.target] = (inDegree[e.target] || 0) + 1));

  const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
  const processed = new Set<string>();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (processed.has(nodeId)) continue;
    processed.add(nodeId);

    const node = nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    const data = node.data as Record<string, unknown>;
    const title = (data.title as string) || node.type || 'Node';
    const now = new Date();

    const step: SimulationStep = {
      nodeId,
      nodeType: node.type as SimulationStep['nodeType'],
      title,
      status: 'success',
      message: getStepMessage(node.type || '', data),
      timestamp: now.toLocaleTimeString(),
    };

    // Simulate approval threshold logic
    if (node.type === 'approval') {
      const threshold = data.autoApproveThreshold as number;
      if (threshold && threshold > 0) {
        step.status = 'warning';
        step.message = `Auto-approve threshold set to ${threshold}%. Pending approver: ${data.approverRole || 'N/A'}.`;
      }
    }

    steps.push(step);

    // Advance queue
    edges
      .filter((e) => e.source === nodeId)
      .forEach((e) => {
        inDegree[e.target]--;
        if (inDegree[e.target] === 0) queue.push(e.target);
      });
  }

  return {
    success: true,
    steps,
    summary: `Workflow executed successfully across ${steps.length} step${steps.length !== 1 ? 's' : ''}.`,
    errors,
    warnings,
  };
}

function getStepMessage(type: string, data: Record<string, unknown>): string {
  switch (type) {
    case 'start':
      return `Workflow initiated: "${data.title || 'Untitled'}"`;
    case 'task':
      return `Task assigned to "${data.assignee || 'Unassigned'}" — due ${data.dueDate || 'TBD'}`;
    case 'approval':
      return `Approval requested from role: "${data.approverRole || 'N/A'}"`;
    case 'automated':
      return `Executing automation: "${data.actionId || 'none selected'}"`;
    case 'end':
      return `Workflow completed. ${data.summaryFlag ? 'Summary report will be generated.' : ''}`;
    default:
      return 'Step processed.';
  }
}
