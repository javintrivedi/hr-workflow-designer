import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useSimulation, useWorkflowIO } from '../../hooks/useWorkflow';

export function Toolbar() {
  const { showSandbox, setShowSandbox, nodes, edges } = useWorkflowStore();
  const { runSimulation } = useSimulation();
  const { handleExport, handleImport, clearWorkflow } = useWorkflowIO();

  const nodeCount = nodes.length;
  const edgeCount = edges.length;

  return (
    <header style={{
      height: 52,
      background: 'var(--header-bg)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      gap: 16,
      flexShrink: 0,
      zIndex: 20,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, color: 'white', fontWeight: 800,
        }}>
          W
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
            HR Workflow Designer
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            Tredence Studio
          </div>
        </div>
      </div>

      <div style={{ width: 1, height: 24, background: 'var(--border)' }} />

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
        <span>{nodeCount} node{nodeCount !== 1 ? 's' : ''}</span>
        <span>·</span>
        <span>{edgeCount} edge{edgeCount !== 1 ? 's' : ''}</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <ToolbarBtn onClick={handleImport} title="Import workflow JSON">
          ↑ Import
        </ToolbarBtn>
        <ToolbarBtn onClick={handleExport} title="Export workflow as JSON">
          ↓ Export
        </ToolbarBtn>
        <ToolbarBtn onClick={() => { if (confirm('Clear all nodes and edges?')) clearWorkflow(); }} variant="danger" title="Clear canvas">
          🗑 Clear
        </ToolbarBtn>

        <div style={{ width: 1, height: 24, background: 'var(--border)' }} />

        <button
          onClick={() => {
            if (!showSandbox) {
              runSimulation();
            } else {
              setShowSandbox(false);
            }
          }}
          style={{
            background: 'var(--accent)',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            padding: '7px 16px',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            letterSpacing: '0.02em',
            transition: 'all 0.15s',
            fontFamily: 'var(--font-sans)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          {showSandbox ? '× Close Sandbox' : '⚡ Test Workflow'}
        </button>
      </div>
    </header>
  );
}

function ToolbarBtn({
  children,
  onClick,
  title,
  variant,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
  variant?: 'default' | 'danger';
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: variant === 'danger' ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.05)',
        border: `1px solid ${variant === 'danger' ? 'rgba(239,68,68,0.25)' : 'var(--border)'}`,
        color: variant === 'danger' ? '#f87171' : 'var(--text-muted)',
        borderRadius: 8,
        padding: '5px 12px',
        fontSize: 11,
        cursor: 'pointer',
        transition: 'all 0.15s',
        fontFamily: 'var(--font-sans)',
        fontWeight: 500,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.color = variant === 'danger' ? '#fca5a5' : 'var(--text-primary)';
        (e.currentTarget as HTMLButtonElement).style.borderColor = variant === 'danger' ? 'rgba(239,68,68,0.5)' : 'var(--accent)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.color = variant === 'danger' ? '#f87171' : 'var(--text-muted)';
        (e.currentTarget as HTMLButtonElement).style.borderColor = variant === 'danger' ? 'rgba(239,68,68,0.25)' : 'var(--border)';
      }}
    >
      {children}
    </button>
  );
}
