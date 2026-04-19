import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';

const NODE_PALETTE = [
  { type: 'start', label: 'Start', icon: '▶', color: '#10b981', desc: 'Workflow entry point' },
  { type: 'task', label: 'Task', icon: '✓', color: '#3b82f6', desc: 'Human task assignment' },
  { type: 'approval', label: 'Approval', icon: '✦', color: '#f59e0b', desc: 'Manager or HR approval' },
  { type: 'automated', label: 'Automated', icon: '⚡', color: '#8b5cf6', desc: 'System-triggered action' },
  { type: 'end', label: 'End', icon: '■', color: '#ec4899', desc: 'Workflow completion' },
];

export function NodeSidebar() {
  const addNode = useWorkflowStore((s) => s.addNode);

  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside style={{
      width: 200,
      minWidth: 200,
      background: 'var(--panel-bg)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '14px 16px 10px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
          Node Palette
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, opacity: 0.6 }}>
          Drag or click to add
        </div>
      </div>

      <div style={{ padding: '10px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {NODE_PALETTE.map(({ type, label, icon, color, desc }) => (
          <div
            key={type}
            draggable
            onDragStart={(e) => handleDragStart(e, type)}
            onClick={() => addNode(type)}
            title={`Click or drag to add ${label} node`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              cursor: 'grab',
              background: `${color}0d`,
              border: `1px solid ${color}30`,
              transition: 'all 0.15s ease',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = `${color}22`;
              (e.currentTarget as HTMLDivElement).style.transform = 'translateX(2px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = `${color}0d`;
              (e.currentTarget as HTMLDivElement).style.transform = 'translateX(0)';
            }}
          >
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              color,
              flexShrink: 0,
            }}>
              {icon}
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                {label}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.3, marginTop: 2 }}>
                {desc}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Templates section */}
      <div style={{ marginTop: 'auto', padding: '10px 10px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
          Quick Tips
        </div>
        {[
          '🖱 Drag nodes to reposition',
          '🔗 Connect node handles',
          '🗑 Select + Delete to remove',
          '✏️ Click node to configure',
        ].map((tip, i) => (
          <div key={i} style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5, lineHeight: 1.4, opacity: 0.7 }}>
            {tip}
          </div>
        ))}
      </div>
    </aside>
  );
}
