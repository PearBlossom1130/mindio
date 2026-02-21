import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import type { MindMapNode, MindMapEdge, HistoryEntry } from '../types';
import { NODE_COLORS, DEFAULT_ROOT_COLOR, STORAGE_KEY, DARK_MODE_KEY } from '../utils/constants';

let nextId = 1;
const getId = () => `node_${nextId++}`;

const defaultNodes: MindMapNode[] = [
  {
    id: 'root',
    type: 'root',
    position: { x: 0, y: 0 },
    data: { label: '중심 주제', color: DEFAULT_ROOT_COLOR, fontSize: 20 },
  },
];

function cloneState(nodes: MindMapNode[], edges: MindMapEdge[]): HistoryEntry {
  return {
    nodes: nodes.map((n) => ({
      ...n,
      data: { ...n.data },
      position: { ...n.position },
    })),
    edges: edges.map((e) => ({ ...e })),
  };
}

function loadInitialState(): { nodes: MindMapNode[]; edges: MindMapEdge[] } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.nodes?.length && data.edges !== undefined) {
        const maxId = data.nodes.reduce((max: number, n: MindMapNode) => {
          const match = n.id.match(/node_(\d+)/);
          return match ? Math.max(max, parseInt(match[1])) : max;
        }, 0);
        nextId = maxId + 1;
        return { nodes: data.nodes, edges: data.edges };
      }
    }
  } catch {
    /* ignore */
  }
  return { nodes: defaultNodes, edges: [] };
}

function loadDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(DARK_MODE_KEY);
    if (saved !== null) return saved === 'true';
  } catch {
    /* ignore */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

interface MindMapStore {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  selectedNodeId: string | null;
  editingNodeId: string | null;
  darkMode: boolean;
  past: HistoryEntry[];
  future: HistoryEntry[];

  onNodesChange: (changes: NodeChange<MindMapNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<MindMapEdge>[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setEditingNodeId: (id: string | null) => void;
  addChildNode: (parentId: string) => void;
  addSiblingNode: (nodeId: string) => void;
  deleteNode: (nodeId: string) => void;
  updateNodeData: (nodeId: string, data: Partial<MindMapNode['data']>) => void;
  updateNodePositions: (positions: Map<string, { x: number; y: number }>) => void;
  loadMindMap: (data: { nodes: MindMapNode[]; edges: MindMapEdge[] }) => void;
  resetMindMap: () => void;
  toggleDarkMode: () => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
}

const initial = loadInitialState();

export const useMindMapStore = create<MindMapStore>((set, get) => ({
  nodes: initial.nodes,
  edges: initial.edges,
  selectedNodeId: null,
  editingNodeId: null,
  darkMode: loadDarkMode(),
  past: [],
  future: [],

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) });
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  setEditingNodeId: (id) => {
    if (id !== null && id !== get().editingNodeId) {
      const { nodes, edges, past } = get();
      set({
        past: [...past.slice(-50), cloneState(nodes, edges)],
        future: [],
        editingNodeId: id,
      });
    } else {
      set({ editingNodeId: id });
    }
  },

  pushHistory: () => {
    const { nodes, edges, past } = get();
    set({
      past: [...past.slice(-50), cloneState(nodes, edges)],
      future: [],
    });
  },

  addChildNode: (parentId) => {
    const { nodes, edges, past } = get();
    const parentNode = nodes.find((n) => n.id === parentId);
    if (!parentNode) return;

    const siblingEdges = edges.filter((e) => e.source === parentId);
    const siblings = siblingEdges
      .map((e) => nodes.find((n) => n.id === e.target))
      .filter(Boolean) as MindMapNode[];

    const colorIndex = siblingEdges.length % NODE_COLORS.length;
    const newId = getId();

    let newY = parentNode.position.y;
    if (siblings.length > 0) {
      const maxY = Math.max(...siblings.map((s) => s.position.y));
      newY = maxY + 80;
    }

    const newNode: MindMapNode = {
      id: newId,
      type: 'mindmap',
      position: { x: parentNode.position.x + 260, y: newY },
      data: {
        label: '새 주제',
        color: NODE_COLORS[colorIndex],
        fontSize: 14,
      },
    };

    const newEdge: MindMapEdge = {
      id: `edge_${parentId}_${newId}`,
      source: parentId,
      target: newId,
    };

    set({
      past: [...past.slice(-50), cloneState(nodes, edges)],
      future: [],
      nodes: [...nodes, newNode],
      edges: [...edges, newEdge],
      selectedNodeId: newId,
      editingNodeId: newId,
    });
  },

  addSiblingNode: (nodeId) => {
    const { edges } = get();
    const parentEdge = edges.find((e) => e.target === nodeId);
    if (!parentEdge) return;
    get().addChildNode(parentEdge.source);
  },

  deleteNode: (nodeId) => {
    if (nodeId === 'root') return;
    const { nodes, edges, past } = get();

    const toDelete = new Set<string>();
    const queue = [nodeId];
    while (queue.length > 0) {
      const current = queue.shift()!;
      toDelete.add(current);
      edges
        .filter((e) => e.source === current)
        .forEach((e) => queue.push(e.target));
    }

    set({
      past: [...past.slice(-50), cloneState(nodes, edges)],
      future: [],
      nodes: nodes.filter((n) => !toDelete.has(n.id)),
      edges: edges.filter(
        (e) => !toDelete.has(e.source) && !toDelete.has(e.target),
      ),
      selectedNodeId: null,
      editingNodeId: null,
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n,
      ),
    });
  },

  updateNodePositions: (positions) => {
    set({
      nodes: get().nodes.map((n) => {
        const pos = positions.get(n.id);
        return pos ? { ...n, position: pos } : n;
      }),
    });
  },

  loadMindMap: (data) => {
    const { nodes, edges, past } = get();
    const maxId = data.nodes.reduce((max: number, n: MindMapNode) => {
      const match = n.id.match(/node_(\d+)/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    nextId = maxId + 1;

    set({
      past: [...past.slice(-50), cloneState(nodes, edges)],
      future: [],
      nodes: data.nodes,
      edges: data.edges,
      selectedNodeId: null,
      editingNodeId: null,
    });
  },

  resetMindMap: () => {
    const { nodes, edges, past } = get();
    nextId = 1;
    set({
      past: [...past.slice(-50), cloneState(nodes, edges)],
      future: [],
      nodes: defaultNodes,
      edges: [],
      selectedNodeId: null,
      editingNodeId: null,
    });
  },

  toggleDarkMode: () => {
    const newVal = !get().darkMode;
    localStorage.setItem(DARK_MODE_KEY, String(newVal));
    set({ darkMode: newVal });
  },

  undo: () => {
    const { past, nodes, edges, future } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [cloneState(nodes, edges), ...future.slice(0, 50)],
      nodes: previous.nodes,
      edges: previous.edges,
      selectedNodeId: null,
      editingNodeId: null,
    });
  },

  redo: () => {
    const { future, nodes, edges, past } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      past: [...past, cloneState(nodes, edges)],
      future: future.slice(1),
      nodes: next.nodes,
      edges: next.edges,
      selectedNodeId: null,
      editingNodeId: null,
    });
  },
}));
