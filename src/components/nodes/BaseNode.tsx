import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { WorkflowNodeData } from '../../types';

interface BaseNodeProps extends NodeProps {
  icon: React.ReactNode;
  label: string;
  accentClass: string;
  bgClass: string;
  children?: React.ReactNode;
  showSource?: boolean;
  showTarget?: boolean;
}

export function BaseNode({
  id,
  icon,
  label,
  accentClass,
  bgClass,
  children,
  showSource = true,
  showTarget = true,
  selected,
}: BaseNodeProps) {
  const selectNode = useWorkflowStore((s) => s.selectNode);

  return (
    <div
      onClick={() => selectNode(id)}
      className={`node-card ${bgClass} ${selected ? 'node-card--selected' : ''}`}
      style={{
        border: selected ? `2px solid var(--accent)` : '2px solid transparent',
        borderRadius: '12px',
        minWidth: '200px',
        maxWidth: '240px',
        boxShadow: selected
          ? '0 0 0 3px rgba(99,102,241,0.15), 0 8px 24px rgba(0,0,0,0.25)'
          : '0 4px 16px rgba(0,0,0,0.2)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        background: 'var(--node-bg)',
        overflow: 'hidden',
      }}
    >
      {showTarget && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: 'var(--accent)', border: '2px solid var(--node-bg)', width: 10, height: 10 }}
        />
      )}

      {/* Header */}
      <div
        className={accentClass}
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <span style={{ fontSize: 14, opacity: 0.9 }}>{icon}</span>
        <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7, fontFamily: 'var(--font-mono)' }}>
          {label}
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: '12px 14px' }}>{children}</div>

      {showSource && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: 'var(--accent)', border: '2px solid var(--node-bg)', width: 10, height: 10 }}
        />
      )}
    </div>
  );
}

export function NodeTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, lineHeight: 1.3 }}>
      {children}
    </div>
  );
}

export function NodeMeta({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
      {children}
    </div>
  );
}
