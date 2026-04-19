import type { NodeProps } from '@xyflow/react';
import { BaseNode, NodeTitle, NodeMeta } from './BaseNode';
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData } from '../../types';

export function StartNode(props: NodeProps) {
  const data = props.data as unknown as StartNodeData;
  return (
    <BaseNode {...props} icon="▶" label="Start" accentClass="" bgClass="" showTarget={false}>
      <NodeTitle>{data.title || 'Start'}</NodeTitle>
      {data.metadata?.length > 0 && (
        <NodeMeta>
          {data.metadata.slice(0, 2).map((m, i) => (
            <div key={i}>{m.key}: <span style={{ color: 'var(--text-secondary)' }}>{m.value}</span></div>
          ))}
        </NodeMeta>
      )}
    </BaseNode>
  );
}

export function TaskNode(props: NodeProps) {
  const data = props.data as unknown as TaskNodeData;
  return (
    <BaseNode {...props} icon="✓" label="Task" accentClass="" bgClass="">
      <NodeTitle>{data.title || 'Task'}</NodeTitle>
      <NodeMeta>
        {data.assignee && <div>👤 {data.assignee}</div>}
        {data.dueDate && <div>📅 {data.dueDate}</div>}
        {data.description && (
          <div style={{ marginTop: 4, opacity: 0.7, fontSize: 10, lineHeight: 1.4 }}>
            {data.description.slice(0, 60)}{data.description.length > 60 ? '…' : ''}
          </div>
        )}
      </NodeMeta>
    </BaseNode>
  );
}

export function ApprovalNode(props: NodeProps) {
  const data = props.data as unknown as ApprovalNodeData;
  return (
    <BaseNode {...props} icon="✦" label="Approval" accentClass="" bgClass="">
      <NodeTitle>{data.title || 'Approval'}</NodeTitle>
      <NodeMeta>
        <div>Role: {data.approverRole || 'N/A'}</div>
        {data.autoApproveThreshold > 0 && (
          <div style={{ marginTop: 4 }}>
            <span style={{
              background: 'rgba(245,158,11,0.15)',
              color: '#f59e0b',
              fontSize: 10,
              padding: '2px 6px',
              borderRadius: 4,
              fontFamily: 'var(--font-mono)',
            }}>
              Auto ≥ {data.autoApproveThreshold}%
            </span>
          </div>
        )}
      </NodeMeta>
    </BaseNode>
  );
}

export function AutomatedNode(props: NodeProps) {
  const data = props.data as unknown as AutomatedNodeData;
  return (
    <BaseNode {...props} icon="⚡" label="Automated" accentClass="" bgClass="">
      <NodeTitle>{data.title || 'Automated Step'}</NodeTitle>
      <NodeMeta>
        {data.actionId ? (
          <span style={{
            background: 'rgba(99,102,241,0.15)',
            color: '#818cf8',
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
            fontFamily: 'var(--font-mono)',
          }}>
            {data.actionId}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No action selected</span>
        )}
      </NodeMeta>
    </BaseNode>
  );
}

export function EndNode(props: NodeProps) {
  const data = props.data as unknown as EndNodeData;
  return (
    <BaseNode {...props} icon="■" label="End" accentClass="" bgClass="" showSource={false}>
      <NodeTitle>{data.endMessage || 'Workflow Complete'}</NodeTitle>
      {data.summaryFlag && (
        <NodeMeta>
          <span style={{
            background: 'rgba(236,72,153,0.15)',
            color: '#f472b6',
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
          }}>
            📊 Summary enabled
          </span>
        </NodeMeta>
      )}
    </BaseNode>
  );
}
