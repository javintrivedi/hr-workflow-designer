import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useWorkflowStore } from './store/workflowStore';
import { useSelectedNode } from './hooks/useWorkflow';
import { Toolbar } from './components/ui/Toolbar';
import { NodeSidebar } from './components/panels/NodeSidebar';
import { WorkflowCanvas } from './components/panels/WorkflowCanvas';
import { ConfigPanel } from './components/panels/ConfigPanel';
import { SandboxPanel } from './components/panels/SandboxPanel';
import './index.css';

function AppInner() {
  const showSandbox = useWorkflowStore((s) => s.showSandbox);
  const { selectedNode } = useSelectedNode();

  return (
    <div className="app-root">
      <Toolbar />
      <div className="app-body">
        <NodeSidebar />
        <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <WorkflowCanvas />
          {showSandbox && <SandboxPanel />}
        </div>
        {selectedNode && <ConfigPanel node={selectedNode} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  );
}
