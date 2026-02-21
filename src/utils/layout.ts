import type { MindMapNode, MindMapEdge } from '../types';
import { LAYOUT } from './constants';

export function calculateTreeLayout(
  nodes: MindMapNode[],
  edges: MindMapEdge[],
): Map<string, { x: number; y: number }> {
  const { NODE_WIDTH, NODE_HEIGHT, H_GAP, V_GAP } = LAYOUT;

  const childrenMap = new Map<string, string[]>();
  edges.forEach((edge) => {
    const children = childrenMap.get(edge.source) || [];
    children.push(edge.target);
    childrenMap.set(edge.source, children);
  });

  const rootNode = nodes.find((n) => n.type === 'root');
  if (!rootNode) return new Map();

  const subtreeHeights = new Map<string, number>();

  function calcHeight(nodeId: string): number {
    const children = childrenMap.get(nodeId) || [];
    if (children.length === 0) {
      subtreeHeights.set(nodeId, NODE_HEIGHT);
      return NODE_HEIGHT;
    }
    let total = 0;
    children.forEach((childId, i) => {
      total += calcHeight(childId);
      if (i < children.length - 1) total += V_GAP;
    });
    const h = Math.max(NODE_HEIGHT, total);
    subtreeHeights.set(nodeId, h);
    return h;
  }

  const rootChildren = childrenMap.get(rootNode.id) || [];
  rootChildren.forEach((id) => calcHeight(id));
  subtreeHeights.set(rootNode.id, NODE_HEIGHT);

  const positions = new Map<string, { x: number; y: number }>();

  function assignPositions(
    nodeId: string,
    x: number,
    yStart: number,
    direction: 1 | -1,
  ) {
    const subtreeH = subtreeHeights.get(nodeId) || NODE_HEIGHT;
    positions.set(nodeId, {
      x,
      y: yStart + subtreeH / 2 - NODE_HEIGHT / 2,
    });

    const children = childrenMap.get(nodeId) || [];
    if (children.length === 0) return;

    const childX = x + direction * (NODE_WIDTH + H_GAP);
    let currentY = yStart;

    children.forEach((childId, i) => {
      const childH = subtreeHeights.get(childId) || NODE_HEIGHT;
      assignPositions(childId, childX, currentY, direction);
      currentY += childH;
      if (i < children.length - 1) currentY += V_GAP;
    });
  }

  positions.set(rootNode.id, { x: 0, y: 0 });

  const mid = Math.ceil(rootChildren.length / 2);
  const rightChildren = rootChildren.slice(0, mid);
  const leftChildren = rootChildren.slice(mid);

  if (rightChildren.length > 0) {
    let totalH = 0;
    rightChildren.forEach((id, i) => {
      totalH += subtreeHeights.get(id) || NODE_HEIGHT;
      if (i < rightChildren.length - 1) totalH += V_GAP;
    });
    let y = -totalH / 2;
    rightChildren.forEach((childId, i) => {
      const h = subtreeHeights.get(childId) || NODE_HEIGHT;
      assignPositions(childId, NODE_WIDTH + H_GAP, y, 1);
      y += h;
      if (i < rightChildren.length - 1) y += V_GAP;
    });
  }

  if (leftChildren.length > 0) {
    let totalH = 0;
    leftChildren.forEach((id, i) => {
      totalH += subtreeHeights.get(id) || NODE_HEIGHT;
      if (i < leftChildren.length - 1) totalH += V_GAP;
    });
    let y = -totalH / 2;
    leftChildren.forEach((childId, i) => {
      const h = subtreeHeights.get(childId) || NODE_HEIGHT;
      assignPositions(childId, -(NODE_WIDTH + H_GAP), y, -1);
      y += h;
      if (i < leftChildren.length - 1) y += V_GAP;
    });
  }

  return positions;
}

export function getNodeSide(
  nodeId: string,
  edges: MindMapEdge[],
  nodes: MindMapNode[],
): 'left' | 'right' {
  const rootNode = nodes.find((n) => n.type === 'root');
  if (!rootNode) return 'right';

  let currentId = nodeId;
  while (true) {
    const parentEdge = edges.find((e) => e.target === currentId);
    if (!parentEdge) return 'right';
    if (parentEdge.source === rootNode.id) {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return 'right';
      return node.position.x < rootNode.position.x ? 'left' : 'right';
    }
    currentId = parentEdge.source;
  }
}
