import React from 'react';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useAutomations } from '../../hooks/useWorkflow';
import { StartForm, TaskForm, ApprovalForm, AutomatedForm, EndForm } from '../forms/NodeForms';
import type {
  WorkflowNodeData, StartNodeData, TaskNodeData,
  ApprovalNodeData, AutomatedNodeData, EndNodeData,
} from '../../types';

const NODE_COLORS: Record<string, string> = {
  start: '#10b981',
  task: '#3b82f6',
  approval: '#f59e0b',
  automated: '#8b5cf6',
  end: '#ec4899',
};

const NODE_LABELS: Record<string, string> = {
  start: '▶ Start Node',
  task: '✓ Task Node',
  approval: '✦ Approval Node',
  automated: '⚡ Automated Step',
  end: '■ End Node',
};

interface ConfigPanelProps {
  node: Node;
}

export function ConfigPanel({ node }: ConfigPanelProps) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const automations = useAutomations();

  const color = NODE_COLORS[node.type || ''] || '#6366f1';
  const label = NODE_LABELS[node.type || ''] || 'Node';

  const handleChange = (partial: Partial<WorkflowNodeData>) => {
    updateNodeData(node.id, partial);
  };

  const d = node.data as unknown;

  return (
    <aside style={{
      width: 280,
      minWidth: 280,
      background: 'var(--panel-bg)',
      borderLeft: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: `${color}12`,
      }}>
        <div>
          <div style={{ fontSize: 11, color, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            {label}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
            {node.id}
          </div>
        </div>
        <button
          onClick={() => selectNode(null)}
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: 'none',
            color: 'var(--text-muted)',
            borderRadius: 6,
            width: 28,
            height: 28,
            cursor: 'pointer',
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>
      </div>

      {/* Accent stripe */}
      <div style={{ height: 2, background: `linear-gradient(90deg, ${color}, transparent)` }} />

      {/* Form content */}
      <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
        {node.type === 'start' && (
          <StartForm data={d as StartNodeData} onChange={handleChange} />
        )}
        {node.type === 'task' && (
          <TaskForm data={d as TaskNodeData} onChange={handleChange} />
        )}
        {node.type === 'approval' && (
          <ApprovalForm data={d as ApprovalNodeData} onChange={handleChange} />
        )}
        {node.type === 'automated' && (
          <AutomatedForm
            data={d as AutomatedNodeData}
            onChange={handleChange}
            automations={automations}
          />
        )}
        {node.type === 'end' && (
          <EndForm data={d as EndNodeData} onChange={handleChange} />
        )}
      </div>
    </aside>
  );
}
