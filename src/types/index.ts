import type { Node, Edge } from '@xyflow/react';

export interface MindMapNodeData {
  label: string;
  color: string;
  fontSize: number;
  [key: string]: unknown;
}

export type MindMapNode = Node<MindMapNodeData, 'root' | 'mindmap'>;
export type MindMapEdge = Edge;

export interface HistoryEntry {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

export interface MindMapFile {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  version: number;
}
