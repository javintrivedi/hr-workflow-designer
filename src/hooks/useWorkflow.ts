import { useEffect, useCallback } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { getAutomations, simulateWorkflow } from '../api/mockApi';

export function useAutomations() {
  const { automations, setAutomations } = useWorkflowStore();

  useEffect(() => {
    if (automations.length === 0) {
      getAutomations().then(setAutomations);
    }
  }, [automations.length, setAutomations]);

  return automations;
}

export function useSimulation() {
  const { nodes, edges, setSimulationResult, setIsSimulating, setShowSandbox } =
    useWorkflowStore();

  const runSimulation = useCallback(async () => {
    setIsSimulating(true);
    setShowSandbox(true);
    setSimulationResult(null);
    try {
      const result = await simulateWorkflow(nodes, edges);
      setSimulationResult(result);
    } finally {
      setIsSimulating(false);
    }
  }, [nodes, edges, setIsSimulating, setShowSandbox, setSimulationResult]);

  return { runSimulation };
}

export function useSelectedNode() {
  const { nodes, selectedNodeId, updateNodeData, selectNode } = useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  return { selectedNode, updateNodeData, selectNode };
}

export function useWorkflowIO() {
  const { exportWorkflow, importWorkflow, clearWorkflow } = useWorkflowStore();

  const handleExport = useCallback(() => {
    const json = exportWorkflow();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportWorkflow]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') importWorkflow(ev.target.result);
      };
      reader.readAsText(file);
    };
    input.click();
  }, [importWorkflow]);

  return { handleExport, handleImport, clearWorkflow };
}
