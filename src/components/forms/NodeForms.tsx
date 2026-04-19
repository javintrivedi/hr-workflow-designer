import React, { useState } from 'react';
import type {
  StartNodeData, TaskNodeData, ApprovalNodeData,
  AutomatedNodeData, EndNodeData, KeyValue, AutomationAction,
} from '../../types';

/* ── shared UI atoms ── */
const fieldStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--input-bg)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '8px 10px',
  color: 'var(--text-primary)',
  fontSize: 12,
  fontFamily: 'var(--font-sans)',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>{children}</label>;
}

function Field({ children }: { children: React.ReactNode }) {
  return <div style={{ marginBottom: 12 }}>{children}</div>;
}

function Input({ value, onChange, placeholder, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={fieldStyle}
      onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
      onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }: {
  value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{ ...fieldStyle, resize: 'vertical', lineHeight: 1.5 }}
      onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
      onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
    />
  );
}

function Select({ value, onChange, children }: {
  value: string; onChange: (v: string) => void; children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ ...fieldStyle, cursor: 'pointer' }}
      onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
      onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
    >
      {children}
    </select>
  );
}

function KVEditor({ pairs, onChange }: { pairs: KeyValue[]; onChange: (pairs: KeyValue[]) => void }) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'key' | 'value', v: string) =>
    onChange(pairs.map((p, idx) => idx === i ? { ...p, [field]: v } : p));

  return (
    <div>
      {pairs.map((p, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
          <input
            value={p.key}
            onChange={(e) => update(i, 'key', e.target.value)}
            placeholder="key"
            style={{ ...fieldStyle, flex: 1 }}
          />
          <input
            value={p.value}
            onChange={(e) => update(i, 'value', e.target.value)}
            placeholder="value"
            style={{ ...fieldStyle, flex: 1 }}
          />
          <button onClick={() => remove(i)} style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'none', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>
      ))}
      <button onClick={add} style={{ fontSize: 11, color: 'var(--accent)', background: 'rgba(99,102,241,0.1)', border: '1px dashed var(--accent)', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', width: '100%' }}>
        + Add field
      </button>
    </div>
  );
}

/* ── Node forms ── */

export function StartForm({ data, onChange }: { data: StartNodeData; onChange: (d: Partial<StartNodeData>) => void }) {
  return (
    <>
      <Field>
        <Label>Start Title</Label>
        <Input value={data.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Employee Onboarding" />
      </Field>
      <Field>
        <Label>Metadata</Label>
        <KVEditor pairs={data.metadata} onChange={(metadata) => onChange({ metadata })} />
      </Field>
    </>
  );
}

export function TaskForm({ data, onChange }: { data: TaskNodeData; onChange: (d: Partial<TaskNodeData>) => void }) {
  return (
    <>
      <Field>
        <Label>Title *</Label>
        <Input value={data.title} onChange={(v) => onChange({ title: v })} placeholder="Task title" />
      </Field>
      <Field>
        <Label>Description</Label>
        <Textarea value={data.description} onChange={(v) => onChange({ description: v })} placeholder="What needs to be done?" />
      </Field>
      <Field>
        <Label>Assignee</Label>
        <Input value={data.assignee} onChange={(v) => onChange({ assignee: v })} placeholder="e.g. HR Coordinator" />
      </Field>
      <Field>
        <Label>Due Date</Label>
        <Input type="date" value={data.dueDate} onChange={(v) => onChange({ dueDate: v })} />
      </Field>
      <Field>
        <Label>Custom Fields</Label>
        <KVEditor pairs={data.customFields} onChange={(customFields) => onChange({ customFields })} />
      </Field>
    </>
  );
}

const APPROVER_ROLES = ['Manager', 'HRBP', 'Director', 'VP', 'CEO', 'Legal', 'Finance'];

export function ApprovalForm({ data, onChange }: { data: ApprovalNodeData; onChange: (d: Partial<ApprovalNodeData>) => void }) {
  return (
    <>
      <Field>
        <Label>Title</Label>
        <Input value={data.title} onChange={(v) => onChange({ title: v })} placeholder="Approval step title" />
      </Field>
      <Field>
        <Label>Approver Role</Label>
        <Select value={data.approverRole} onChange={(v) => onChange({ approverRole: v })}>
          {APPROVER_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
      </Field>
      <Field>
        <Label>Auto-approve Threshold (%)</Label>
        <Input
          type="number"
          value={String(data.autoApproveThreshold)}
          onChange={(v) => onChange({ autoApproveThreshold: Number(v) })}
          placeholder="0 = disabled"
        />
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
          Set to 0 to disable auto-approval
        </div>
      </Field>
    </>
  );
}

export function AutomatedForm({
  data,
  onChange,
  automations,
}: {
  data: AutomatedNodeData;
  onChange: (d: Partial<AutomatedNodeData>) => void;
  automations: AutomationAction[];
}) {
  const selectedAction = automations.find((a) => a.id === data.actionId);

  const handleActionChange = (actionId: string) => {
    const action = automations.find((a) => a.id === actionId);
    const actionParams: Record<string, string> = {};
    action?.params.forEach((p) => (actionParams[p] = data.actionParams[p] || ''));
    onChange({ actionId, actionParams });
  };

  return (
    <>
      <Field>
        <Label>Title</Label>
        <Input value={data.title} onChange={(v) => onChange({ title: v })} placeholder="Step title" />
      </Field>
      <Field>
        <Label>Action</Label>
        <Select value={data.actionId} onChange={handleActionChange}>
          <option value="">— Select action —</option>
          {automations.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </Select>
      </Field>
      {selectedAction && selectedAction.params.length > 0 && (
        <Field>
          <Label>Parameters</Label>
          {selectedAction.params.map((param) => (
            <div key={param} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, fontFamily: 'var(--font-mono)' }}>{param}</div>
              <Input
                value={data.actionParams[param] || ''}
                onChange={(v) => onChange({ actionParams: { ...data.actionParams, [param]: v } })}
                placeholder={`Enter ${param}`}
              />
            </div>
          ))}
        </Field>
      )}
    </>
  );
}

export function EndForm({ data, onChange }: { data: EndNodeData; onChange: (d: Partial<EndNodeData>) => void }) {
  return (
    <>
      <Field>
        <Label>End Message</Label>
        <Textarea value={data.endMessage} onChange={(v) => onChange({ endMessage: v })} placeholder="Completion message" />
      </Field>
      <Field>
        <Label>Generate Summary Report</Label>
        <div
          onClick={() => onChange({ summaryFlag: !data.summaryFlag })}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            padding: '8px 10px',
            background: data.summaryFlag ? 'rgba(236,72,153,0.1)' : 'var(--input-bg)',
            border: `1px solid ${data.summaryFlag ? '#ec4899' : 'var(--border)'}`,
            borderRadius: 8,
            transition: 'all 0.2s',
          }}
        >
          <div style={{
            width: 36, height: 20, borderRadius: 10,
            background: data.summaryFlag ? '#ec4899' : 'var(--border)',
            position: 'relative', transition: 'background 0.2s',
          }}>
            <div style={{
              position: 'absolute', top: 2, left: data.summaryFlag ? 18 : 2,
              width: 16, height: 16, borderRadius: 8, background: 'white',
              transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
            }} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {data.summaryFlag ? 'Enabled' : 'Disabled'}
          </span>
        </div>
      </Field>
    </>
  );
}
