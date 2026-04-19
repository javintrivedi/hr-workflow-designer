import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useSimulation } from '../../hooks/useWorkflow';
import type { SimulationStep } from '../../types';

const STATUS_CONFIG = {
  success: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: '✓' },
  warning: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: '⚠' },
  error: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: '✕' },
  skipped: { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', icon: '—' },
};

const NODE_TYPE_ICONS: Record<string, string> = {
  start: '▶',
  task: '✓',
  approval: '✦',
  automated: '⚡',
  end: '■',
};

function StepItem({ step, index }: { step: SimulationStep; index: number }) {
  const cfg = STATUS_CONFIG[step.status];
  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        padding: '10px 0',
        borderBottom: '1px solid var(--border)',
        animation: `fadeSlideIn 0.3s ease forwards`,
        animationDelay: `${index * 80}ms`,
        opacity: 0,
      }}
    >
      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <div style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          background: cfg.bg,
          border: `1px solid ${cfg.color}40`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 13,
          color: cfg.color,
          fontWeight: 700,
        }}>
          {cfg.icon}
        </div>
        <div style={{ width: 1, flex: 1, background: 'var(--border)', minHeight: 8 }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, opacity: 0.5 }}>{NODE_TYPE_ICONS[step.nodeType]}</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{step.title}</span>
          </div>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0, marginLeft: 8 }}>
            {step.timestamp}
          </span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{step.message}</div>
      </div>
    </div>
  );
}

export function SandboxPanel() {
  const { simulationResult, isSimulating, setShowSandbox } = useWorkflowStore();
  const { runSimulation } = useSimulation();

  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 200,
      right: 0,
      height: 320,
      background: 'var(--panel-bg)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      boxShadow: '0 -8px 32px rgba(0,0,0,0.3)',
    }}>
      {/* Header */}
      <div style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--panel-bg)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            ⚡ Workflow Sandbox
          </div>
          {simulationResult && (
            <span style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 20,
              background: simulationResult.success ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
              color: simulationResult.success ? '#10b981' : '#ef4444',
              fontWeight: 600,
            }}>
              {simulationResult.success ? '✓ PASS' : '✕ FAIL'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            style={{
              background: isSimulating ? 'rgba(99,102,241,0.3)' : 'var(--accent)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 11,
              fontWeight: 600,
              cursor: isSimulating ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.15s',
            }}
          >
            {isSimulating ? '⏳ Running…' : '▶ Run Simulation'}
          </button>
          <button
            onClick={() => setShowSandbox(false)}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              borderRadius: 8,
              padding: '6px 10px',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Steps */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px' }}>
          {isSimulating && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 0', color: 'var(--text-muted)', fontSize: 12 }}>
              <div style={{ width: 16, height: 16, border: '2px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Running workflow simulation…
            </div>
          )}
          {!isSimulating && !simulationResult && (
            <div style={{ color: 'var(--text-muted)', fontSize: 12, padding: '20px 0', textAlign: 'center', opacity: 0.5 }}>
              Click "Run Simulation" to execute the workflow
            </div>
          )}
          {simulationResult && simulationResult.steps.map((step, i) => (
            <StepItem key={step.nodeId} step={step} index={i} />
          ))}
        </div>

        {/* Summary */}
        {simulationResult && (
          <div style={{
            width: 240,
            borderLeft: '1px solid var(--border)',
            padding: '12px 14px',
            overflowY: 'auto',
            fontSize: 11,
          }}>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
              Summary
            </div>
            <div style={{ color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
              {simulationResult.summary}
            </div>

            {simulationResult.errors.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ color: '#ef4444', fontWeight: 600, marginBottom: 4 }}>Errors</div>
                {simulationResult.errors.map((e, i) => (
                  <div key={i} style={{ color: '#f87171', marginBottom: 4, lineHeight: 1.4 }}>• {e}</div>
                ))}
              </div>
            )}

            {simulationResult.warnings.length > 0 && (
              <div>
                <div style={{ color: '#f59e0b', fontWeight: 600, marginBottom: 4 }}>Warnings</div>
                {simulationResult.warnings.map((w, i) => (
                  <div key={i} style={{ color: '#fbbf24', marginBottom: 4, lineHeight: 1.4 }}>• {w}</div>
                ))}
              </div>
            )}

            {simulationResult.errors.length === 0 && simulationResult.warnings.length === 0 && (
              <div style={{ color: '#10b981' }}>✓ No issues detected</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
