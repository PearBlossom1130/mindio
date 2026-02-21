import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type OnSelectionChangeFunc,
  type NodeMouseHandler,
  type OnConnectEnd,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMindMapStore } from '../store/mindMapStore';
import { RootNode } from './nodes/RootNode';
import { MindMapNode } from './nodes/MindMapNode';

const nodeTypes = {
  root: RootNode,
  mindmap: MindMapNode,
};

export function MindMapCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    setSelectedNodeId,
    setEditingNodeId,
    addChildNode,
    darkMode,
  } = useMindMapStore();

  const styledEdges = useMemo(
    () =>
      edges.map((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const color = sourceNode?.data?.color || '#94a3b8';
        return {
          ...edge,
          type: 'default',
          style: { strokeWidth: 2.5, stroke: color },
        };
      }),
    [edges, nodes],
  );

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId],
  );

  const onNodeDoubleClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setEditingNodeId(node.id);
    },
    [setEditingNodeId],
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setEditingNodeId(null);
  }, [setSelectedNodeId, setEditingNodeId]);

  const onSelectionChange: OnSelectionChangeFunc = useCallback(
    ({ nodes: selectedNodes }) => {
      if (selectedNodes.length === 1) {
        setSelectedNodeId(selectedNodes[0].id);
      } else if (selectedNodes.length === 0) {
        setSelectedNodeId(null);
      }
    },
    [setSelectedNodeId],
  );

  const onConnectEnd: OnConnectEnd = useCallback(
    (event, connectionState) => {
      const fromNode = connectionState.fromNode;
      if (!fromNode?.id) return;
      const target = (event as MouseEvent).target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('.react-flow__pane')) {
        addChildNode(fromNode.id);
      }
    },
    [addChildNode],
  );

  return (
    <div className="flex-1 h-full">
      <ReactFlow
        nodes={nodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onPaneClick={onPaneClick}
        onSelectionChange={onSelectionChange}
        onConnectEnd={onConnectEnd}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1.2 }}
        minZoom={0.1}
        maxZoom={3}
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
        defaultEdgeOptions={{
          type: 'default',
          animated: false,
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color={darkMode ? '#334155' : '#cbd5e1'}
        />
        <Controls
          showInteractive={false}
          className="!shadow-lg !rounded-lg"
        />
        <MiniMap
          nodeColor={(node) => {
            const data = node.data as { color?: string } | undefined;
            return data?.color || '#6366f1';
          }}
          maskColor={darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)'}
          className="!shadow-lg"
        />
      </ReactFlow>
    </div>
  );
}
